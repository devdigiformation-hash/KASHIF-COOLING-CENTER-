import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, hashPassword, hasRole, logAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getAdminSession();
  if (!hasRole(session, ["OWNER", "MANAGER"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [users, auditLogs] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        isActive: true,
        createdAt: true,
      },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
  ]);

  return NextResponse.json({ users, auditLogs });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!hasRole(session, ["OWNER"])) {
    return NextResponse.json(
      { error: "Only Owners can create staff accounts." },
      { status: 403 }
    );
  }

  const body = (await req.json()) as {
    email?: string;
    name?: string;
    password?: string;
    role?: string;
    phone?: string;
  };

  if (!body.email || !body.name || !body.password || body.password.length < 8) {
    return NextResponse.json(
      { error: "Valid name, email, and 8+ char password required." },
      { status: 400 }
    );
  }

  const role = ["OWNER", "MANAGER", "TECHNICIAN"].includes(body.role || "")
    ? (body.role as string)
    : "TECHNICIAN";

  const created = await prisma.user.create({
    data: {
      email: body.email.trim().toLowerCase(),
      name: body.name.trim(),
      passwordHash: hashPassword(body.password),
      role,
      phone: body.phone?.trim() || null,
      isActive: true,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
    },
  });

  await logAudit({
    actorId: session!.userId,
    actorEmail: session!.email,
    action: "CREATE_STAFF_USER",
    entityType: "User",
    entityId: created.email,
    details: { role },
  });

  return NextResponse.json({ ok: true, user: created }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!hasRole(session, ["OWNER"])) {
    return NextResponse.json(
      { error: "Only Owners can modify staff accounts." },
      { status: 403 }
    );
  }

  const body = (await req.json()) as {
    id?: string;
    isActive?: boolean;
    role?: string;
  };

  if (!body.id) {
    return NextResponse.json({ error: "User ID required" }, { status: 400 });
  }

  if (body.id === session!.userId && body.isActive === false) {
    return NextResponse.json(
      { error: "Cannot deactivate your own signed-in owner account." },
      { status: 400 }
    );
  }

  const updated = await prisma.user.update({
    where: { id: body.id },
    data: {
      ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
      ...(body.role && ["OWNER", "MANAGER", "TECHNICIAN"].includes(body.role)
        ? { role: body.role }
        : {}),
    },
    select: { id: true, email: true, role: true, isActive: true },
  });

  await logAudit({
    actorId: session!.userId,
    actorEmail: session!.email,
    action: "UPDATE_STAFF_USER",
    entityType: "User",
    entityId: updated.email,
    details: { role: updated.role, isActive: updated.isActive },
  });

  return NextResponse.json({ ok: true, user: updated });
}
