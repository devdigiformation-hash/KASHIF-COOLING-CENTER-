import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, hasRole, logAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateRequestAdminSchema } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.serviceRequest.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Request not found" }, { status: 404 });
  }

  if (
    session.role === "TECHNICIAN" &&
    existing.assignedTechId !== session.userId
  ) {
    return NextResponse.json(
      { error: "Technicians may only update jobs assigned to them." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = updateRequestAdminSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const nextTechId =
    data.assignedTechId !== undefined
      ? data.assignedTechId
      : existing.assignedTechId;
  const nextDate =
    data.scheduledDate !== undefined
      ? data.scheduledDate
      : existing.scheduledDate;
  const nextWindow =
    data.scheduledWindow !== undefined
      ? data.scheduledWindow
      : existing.scheduledWindow;

  // Role check for reassigning technicians or scheduling
  if (
    (data.assignedTechId !== undefined ||
      data.scheduledDate !== undefined ||
      data.scheduledWindow !== undefined) &&
    !hasRole(session, ["OWNER", "MANAGER"])
  ) {
    return NextResponse.json(
      { error: "Only Owners or Managers can assign technicians or schedules." },
      { status: 403 }
    );
  }

  // Conflict detection: same technician, same date, same window, active job
  if (nextTechId && nextDate && nextWindow) {
    const conflict = await prisma.serviceRequest.findFirst({
      where: {
        id: { not: id },
        assignedTechId: nextTechId,
        scheduledDate: nextDate,
        scheduledWindow: nextWindow,
        status: { notIn: ["COMPLETED", "CANCELLED"] },
      },
      select: { referenceCode: true, customerName: true },
    });
    if (conflict) {
      return NextResponse.json(
        {
          error: `Schedule conflict: selected technician is already booked for ${conflict.referenceCode} (${conflict.customerName}) on ${nextDate} (${nextWindow}).`,
        },
        { status: 409 }
      );
    }
  }

  const updated = await prisma.serviceRequest.update({
    where: { id },
    data: {
      ...(data.status ? { status: data.status } : {}),
      ...(data.priority ? { priority: data.priority } : {}),
      ...(data.assignedTechId !== undefined
        ? { assignedTechId: data.assignedTechId || null }
        : {}),
      ...(data.scheduledDate !== undefined
        ? { scheduledDate: data.scheduledDate || null }
        : {}),
      ...(data.scheduledWindow !== undefined
        ? { scheduledWindow: data.scheduledWindow || null }
        : {}),
      ...(data.adminNotes !== undefined ? { adminNotes: data.adminNotes } : {}),
    },
    include: {
      assignedTech: { select: { id: true, name: true, email: true } },
      timeline: { orderBy: { createdAt: "desc" } },
      job: true,
      invoices: true,
    },
  });

  if (data.status || data.timelineNote) {
    await prisma.requestTimelineEvent.create({
      data: {
        requestId: id,
        status: data.status || updated.status,
        note:
          data.timelineNote?.trim() ||
          `Status updated to ${data.status || updated.status}${nextDate ? ` (${nextDate})` : ""}.`,
        actorName: session.name,
        isCustomerVisible: data.isCustomerVisible ?? true,
      },
    });
  }

  await logAudit({
    actorId: session.userId,
    actorEmail: session.email,
    action: "UPDATE_REQUEST",
    entityType: "ServiceRequest",
    entityId: existing.referenceCode,
    details: {
      status: data.status,
      assignedTechId: data.assignedTechId,
      scheduledDate: data.scheduledDate,
    },
  });

  const refreshed = await prisma.serviceRequest.findUnique({
    where: { id },
    include: {
      assignedTech: { select: { id: true, name: true, email: true } },
      timeline: { orderBy: { createdAt: "desc" } },
      job: true,
      invoices: true,
    },
  });

  return NextResponse.json({ ok: true, request: refreshed });
}
