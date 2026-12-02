import { NextRequest, NextResponse } from "next/server";
import PDFDocument from "pdfkit";
import { getAdminSession, hashPin } from "@/lib/auth";
import { BRAND } from "@/lib/config";
import { prisma } from "@/lib/prisma";
import { getSiteConfig } from "@/lib/settings";
import { normalizePakPhone } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      request: true,
    },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  // Authorize either authenticated Admin OR verified customer via ref + pin/phone
  const session = await getAdminSession();
  if (!session) {
    const ref = req.nextUrl.searchParams.get("ref")?.trim().toUpperCase() || "";
    const verification = req.nextUrl.searchParams.get("v")?.trim() || "";
    const matchesRef = ref === invoice.request.referenceCode;
    const matchesPin =
      verification.length > 0 &&
      hashPin(verification) === invoice.request.verificationPinHash;
    const normPhone = normalizePakPhone(verification);
    const matchesPhone =
      normPhone.length >= 10 && normPhone === invoice.request.customerPhone;

    if (!matchesRef || (!matchesPin && !matchesPhone)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const siteConfig = await getSiteConfig();
  const items = JSON.parse(invoice.lineItemsJson) as Array<{
    description: string;
    qty: number;
    unitPricePkr: number;
    totalPkr: number;
  }>;

  const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 48 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Header band
    doc.rect(0, 0, doc.page.width, 110).fill("#07142B");
    doc
      .fillColor("#64D9FF")
      .fontSize(20)
      .font("Helvetica-Bold")
      .text(BRAND.name, 48, 32);
    doc
      .fillColor("#C6D2E2")
      .fontSize(10)
      .font("Helvetica")
      .text(`${BRAND.slogan}  •  Service Estimate & Invoice`, 48, 58);

    if (invoice.isDemo) {
      doc
        .fillColor("#FACC15")
        .fontSize(10)
        .font("Helvetica-Bold")
        .text("DEMO RECORD — SAMPLE INVOICE ONLY", 48, 76);
    }

    doc
      .fillColor("#FFFFFF")
      .fontSize(11)
      .font("Helvetica-Bold")
      .text(invoice.invoiceNumber, 360, 34, { align: "right", width: 185 });
    doc
      .fillColor("#C6D2E2")
      .fontSize(9)
      .font("Helvetica")
      .text(
        `Status: ${invoice.paymentStatus} | Issued: ${invoice.issuedAt.toISOString().slice(0, 10)}`,
        360,
        54,
        { align: "right", width: 185 }
      );

    // Customer & Job Metadata
    let y = 132;
    doc.fillColor("#101827").fontSize(11).font("Helvetica-Bold");
    doc.text("Customer & Service Details", 48, y);
    y += 18;

    doc.fontSize(9.5).font("Helvetica").fillColor("#334155");
    doc.text(`Reference: ${invoice.request.referenceCode}`, 48, y);
    doc.text(`Customer: ${invoice.request.customerName}`, 300, y);
    y += 15;
    doc.text(`Phone: ${invoice.request.customerPhone}`, 48, y);
    doc.text(`Appliance: ${invoice.request.applianceType}`, 300, y);
    y += 15;
    doc.text(`Area: ${invoice.request.areaName}`, 48, y, { width: 495 });
    y += 28;

    // Table Header
    doc.rect(48, y, 498, 24).fill("#102D63");
    doc.fillColor("#FFFFFF").fontSize(9.5).font("Helvetica-Bold");
    doc.text("Description", 56, y + 7, { width: 250 });
    doc.text("Qty", 315, y + 7, { width: 45, align: "right" });
    doc.text("Unit (PKR)", 370, y + 7, { width: 80, align: "right" });
    doc.text("Total (PKR)", 458, y + 7, { width: 80, align: "right" });
    y += 30;

    doc.font("Helvetica").fillColor("#0F172A").fontSize(9.5);
    for (const item of items) {
      doc.text(item.description, 56, y, { width: 250 });
      doc.text(String(item.qty), 315, y, { width: 45, align: "right" });
      doc.text(item.unitPricePkr.toLocaleString("en-PK"), 370, y, {
        width: 80,
        align: "right",
      });
      doc.text(item.totalPkr.toLocaleString("en-PK"), 458, y, {
        width: 80,
        align: "right",
      });
      y += 22;
      doc
        .moveTo(48, y - 4)
        .lineTo(546, y - 4)
        .strokeColor("#E2E8F0")
        .lineWidth(0.5)
        .stroke();
    }

    y += 14;
    doc.font("Helvetica").fontSize(10).fillColor("#334155");
    doc.text("Subtotal:", 360, y, { width: 90, align: "right" });
    doc.text(`PKR ${invoice.subtotalPkr.toLocaleString("en-PK")}`, 458, y, {
      width: 80,
      align: "right",
    });
    y += 18;
    doc.text(`${invoice.taxLabel} (${invoice.taxRatePercent}%):`, 290, y, {
      width: 160,
      align: "right",
    });
    doc.text(`PKR ${invoice.taxAmountPkr.toLocaleString("en-PK")}`, 458, y, {
      width: 80,
      align: "right",
    });
    y += 22;
    doc.font("Helvetica-Bold").fontSize(12).fillColor("#07142B");
    doc.text("Total:", 360, y, { width: 90, align: "right" });
    doc.text(`PKR ${invoice.totalPkr.toLocaleString("en-PK")}`, 458, y, {
      width: 80,
      align: "right",
    });

    if (invoice.notes) {
      y += 36;
      doc.font("Helvetica-Bold").fontSize(9.5).fillColor("#102D63");
      doc.text("Notes & Terms", 48, y);
      y += 14;
      doc.font("Helvetica").fontSize(9).fillColor("#475569");
      doc.text(invoice.notes, 48, y, { width: 498 });
    }

    // Footer disclaimer
    doc
      .fontSize(8)
      .fillColor("#64748B")
      .text(
        `Platform made by ${BRAND.creator.name} (${BRAND.creator.website}) • Showcase WhatsApp: ${siteConfig.whatsappDisplay} • ${siteConfig.sampleAddressNotice}`,
        48,
        doc.page.height - 56,
        { width: 498, align: "center" }
      );

    doc.end();
  });

  return new NextResponse(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${invoice.invoiceNumber}.pdf"`,
    },
  });
}
