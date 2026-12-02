import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const includeDemo = req.nextUrl.searchParams.get("includeDemo") !== "false";
  const from = req.nextUrl.searchParams.get("from");
  const to = req.nextUrl.searchParams.get("to");

  const where: Record<string, unknown> = {};
  if (!includeDemo) {
    where.isDemo = false;
  }
  if (from || to) {
    where.createdAt = {
      ...(from ? { gte: new Date(`${from}T00:00:00.000Z`) } : {}),
      ...(to ? { lte: new Date(`${to}T23:59:59.999Z`) } : {}),
    };
  }
  if (session.role === "TECHNICIAN") {
    where.assignedTechId = session.userId;
  }

  const [requests, invoices, inventory] = await Promise.all([
    prisma.serviceRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        referenceCode: true,
        customerName: true,
        serviceSlug: true,
        status: true,
        isDemo: true,
        createdAt: true,
        preferredDate: true,
      },
    }),
    prisma.invoice.findMany({
      where: !includeDemo ? { isDemo: false } : undefined,
      select: { totalPkr: true, paymentStatus: true, isDemo: true },
    }),
    prisma.inventoryItem.findMany({
      orderBy: { quantity: "asc" },
    }),
  ]);

  const counts = {
    totalRequests: requests.length,
    newRequests: requests.filter((r) => r.status === "NEW").length,
    openJobs: requests.filter(
      (r) =>
        !["COMPLETED", "CANCELLED"].includes(r.status)
    ).length,
    completedJobs: requests.filter((r) => r.status === "COMPLETED").length,
    pendingEstimates: requests.filter((r) => r.status === "ESTIMATE_PENDING")
      .length,
    demoRecords: requests.filter((r) => r.isDemo).length,
    totalInvoicedPkr: invoices
      .filter((i) => i.paymentStatus !== "VOID")
      .reduce((acc, i) => acc + i.totalPkr, 0),
    paidInvoicedPkr: invoices
      .filter((i) => i.paymentStatus === "PAID")
      .reduce((acc, i) => acc + i.totalPkr, 0),
    lowStockCount: inventory.filter((item) => item.quantity <= item.reorderLevel)
      .length,
  };

  const byCategory: Record<string, number> = {};
  for (const r of requests) {
    byCategory[r.serviceSlug] = (byCategory[r.serviceSlug] || 0) + 1;
  }

  return NextResponse.json({
    counts,
    byCategory,
    recentRequests: requests.slice(0, 6),
    lowStockItems: inventory.filter(
      (item) => item.quantity <= item.reorderLevel
    ),
  });
}
