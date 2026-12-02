import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, logAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ requestId: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { requestId } = await context.params;
  const sr = await prisma.serviceRequest.findUnique({
    where: { id: requestId },
  });
  if (!sr) {
    return NextResponse.json({ error: "Request not found" }, { status: 404 });
  }

  if (session.role === "TECHNICIAN" && sr.assignedTechId !== session.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json()) as {
    diagnosis?: string;
    workPerformed?: string;
    partsUsed?: Array<{ name: string; qty: number; unit: string }>;
    technicianNotes?: string;
  };

  const job = await prisma.jobRecord.upsert({
    where: { requestId },
    create: {
      requestId,
      diagnosis: body.diagnosis || "",
      workPerformed: body.workPerformed || "",
      partsUsedJson: JSON.stringify(body.partsUsed || []),
      technicianNotes: body.technicianNotes || "",
      startedAt: new Date(),
    },
    update: {
      diagnosis: body.diagnosis ?? "",
      workPerformed: body.workPerformed ?? "",
      partsUsedJson: JSON.stringify(body.partsUsed || []),
      technicianNotes: body.technicianNotes ?? "",
      ...(sr.status === "COMPLETED" ? { completedAt: new Date() } : {}),
    },
  });

  await logAudit({
    actorId: session.userId,
    actorEmail: session.email,
    action: "UPSERT_JOB_RECORD",
    entityType: "JobRecord",
    entityId: sr.referenceCode,
  });

  return NextResponse.json({ ok: true, job });
}
