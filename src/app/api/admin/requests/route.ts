import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const q = req.nextUrl.searchParams.get("q")?.trim() || "";
  const status = req.nextUrl.searchParams.get("status")?.trim() || "";
  const serviceSlug = req.nextUrl.searchParams.get("service")?.trim() || "";
  const includeDemo = req.nextUrl.searchParams.get("includeDemo") !== "false";

  const where: Record<string, unknown> = {};
  if (!includeDemo) where.isDemo = false;
  if (status && status !== "ALL") where.status = status;
  if (serviceSlug && serviceSlug !== "ALL") where.serviceSlug = serviceSlug;
  if (session.role === "TECHNICIAN") where.assignedTechId = session.userId;

  if (q) {
    where.OR = [
      { referenceCode: { contains: q } },
      { customerName: { contains: q } },
      { customerPhone: { contains: q } },
      { areaName: { contains: q } },
      { applianceType: { contains: q } },
    ];
  }

  const [requests, technicians] = await Promise.all([
    prisma.serviceRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        assignedTech: { select: { id: true, name: true, email: true } },
        timeline: { orderBy: { createdAt: "desc" } },
        job: true,
        invoices: { orderBy: { issuedAt: "desc" } },
      },
    }),
    prisma.user.findMany({
      where: { isActive: true, role: { in: ["TECHNICIAN", "MANAGER", "OWNER"] } },
      select: { id: true, name: true, role: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return NextResponse.json({ requests, technicians });
}
