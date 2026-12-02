import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, hasRole, logAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createInvoiceSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const includeDemo = req.nextUrl.searchParams.get("includeDemo") !== "false";

  const invoices = await prisma.invoice.findMany({
    where: !includeDemo ? { isDemo: false } : undefined,
    orderBy: { issuedAt: "desc" },
    include: {
      request: {
        select: {
          referenceCode: true,
          customerName: true,
          customerPhone: true,
          serviceSlug: true,
          applianceType: true,
          isDemo: true,
        },
      },
    },
  });

  return NextResponse.json({ invoices });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!hasRole(session, ["OWNER", "MANAGER"])) {
    return NextResponse.json(
      { error: "Only Owners or Managers can issue invoices." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = createInvoiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid invoice data" },
      { status: 400 }
    );
  }

  const sr = await prisma.serviceRequest.findUnique({
    where: { id: parsed.data.requestId },
  });
  if (!sr) {
    return NextResponse.json(
      { error: "Service request not found" },
      { status: 404 }
    );
  }

  // Deterministic math for line items, subtotal, tax, and grand total
  const normalizedItems = parsed.data.lineItems.map((item) => {
    const qty = Math.round(item.qty);
    const unitPricePkr = Math.round(item.unitPricePkr);
    return {
      description: item.description.trim(),
      qty,
      unitPricePkr,
      totalPkr: qty * unitPricePkr,
    };
  });

  const subtotalPkr = normalizedItems.reduce((sum, i) => sum + i.totalPkr, 0);
  const taxAmountPkr = Math.round(
    (subtotalPkr * parsed.data.taxRatePercent) / 100
  );
  const totalPkr = subtotalPkr + taxAmountPkr;
  const invoiceNumber = `INV-${new Date().getFullYear()}-${crypto
    .randomBytes(3)
    .toString("hex")
    .toUpperCase()}`;

  const created = await prisma.invoice.create({
    data: {
      invoiceNumber,
      requestId: sr.id,
      lineItemsJson: JSON.stringify(normalizedItems),
      taxRatePercent: parsed.data.taxRatePercent,
      taxLabel: parsed.data.taxLabel,
      subtotalPkr,
      taxAmountPkr,
      totalPkr,
      paymentStatus: parsed.data.paymentStatus,
      notes: parsed.data.notes?.trim() || null,
      isDemo: sr.isDemo,
    },
    include: {
      request: {
        select: {
          referenceCode: true,
          customerName: true,
          customerPhone: true,
          serviceSlug: true,
          applianceType: true,
          isDemo: true,
        },
      },
    },
  });

  await prisma.requestTimelineEvent.create({
    data: {
      requestId: sr.id,
      status: sr.status,
      note: `Invoice ${invoiceNumber} created for PKR ${totalPkr.toLocaleString("en-PK")} (${parsed.data.paymentStatus}).`,
      actorName: session!.name,
      isCustomerVisible: true,
    },
  });

  await logAudit({
    actorId: session!.userId,
    actorEmail: session!.email,
    action: "CREATE_INVOICE",
    entityType: "Invoice",
    entityId: invoiceNumber,
    details: { requestRef: sr.referenceCode, totalPkr },
  });

  return NextResponse.json({ ok: true, invoice: created }, { status: 201 });
}
