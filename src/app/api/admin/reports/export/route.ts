import ExcelJS from "exceljs";
import { NextRequest, NextResponse } from "next/server";
import PDFDocument from "pdfkit";
import { getAdminSession, hasRole } from "@/lib/auth";
import { BRAND } from "@/lib/config";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!hasRole(session, ["OWNER", "MANAGER"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const format = req.nextUrl.searchParams.get("format") || "csv";
  const from = req.nextUrl.searchParams.get("from");
  const to = req.nextUrl.searchParams.get("to");
  const includeDemo = req.nextUrl.searchParams.get("includeDemo") !== "false";

  const where: Record<string, unknown> = {};
  if (!includeDemo) where.isDemo = false;
  if (from || to) {
    where.createdAt = {
      ...(from ? { gte: new Date(`${from}T00:00:00.000Z`) } : {}),
      ...(to ? { lte: new Date(`${to}T23:59:59.999Z`) } : {}),
    };
  }

  const rows = await prisma.serviceRequest.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      assignedTech: { select: { name: true } },
      invoices: {
        where: { paymentStatus: { not: "VOID" } },
        select: { invoiceNumber: true, totalPkr: true, paymentStatus: true },
      },
    },
  });

  const flat = rows.map((r) => ({
    Reference: r.referenceCode,
    Demo: r.isDemo ? "DEMO" : "PRODUCTION",
    Customer: r.customerName,
    Phone: r.customerPhone,
    Service: r.serviceSlug,
    Appliance: r.applianceType,
    Area: r.areaName,
    PreferredDate: r.preferredDate,
    Status: r.status,
    Technician: r.assignedTech?.name || "Unassigned",
    InvoicedPkr: r.invoices.reduce((sum, inv) => sum + inv.totalPkr, 0),
    CreatedAt: r.createdAt.toISOString(),
  }));

  if (format === "xlsx") {
    const wb = new ExcelJS.Workbook();
    wb.creator = BRAND.name;
    const ws = wb.addWorksheet("Service Requests");
    ws.columns = [
      { header: "Reference", key: "Reference", width: 16 },
      { header: "Record Type", key: "Demo", width: 14 },
      { header: "Customer", key: "Customer", width: 24 },
      { header: "Phone", key: "Phone", width: 16 },
      { header: "Service", key: "Service", width: 18 },
      { header: "Appliance", key: "Appliance", width: 26 },
      { header: "Area", key: "Area", width: 28 },
      { header: "Preferred Date", key: "PreferredDate", width: 15 },
      { header: "Status", key: "Status", width: 20 },
      { header: "Technician", key: "Technician", width: 24 },
      { header: "Invoiced (PKR)", key: "InvoicedPkr", width: 16 },
      { header: "Created At", key: "CreatedAt", width: 24 },
    ];
    ws.addRows(flat);
    const buffer = await wb.xlsx.writeBuffer();
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="kashif-cooling-report.xlsx"`,
      },
    });
  }

  if (format === "pdf") {
    const pdfBuf = await new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({
        size: "A4",
        layout: "landscape",
        margin: 36,
      });
      const chunks: Buffer[] = [];
      doc.on("data", (c: Buffer) => chunks.push(c));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      doc.rect(0, 0, doc.page.width, 64).fill("#07142B");
      doc
        .fillColor("#64D9FF")
        .fontSize(16)
        .font("Helvetica-Bold")
        .text(`${BRAND.name} — Operations Report`, 36, 20);
      doc
        .fillColor("#C6D2E2")
        .fontSize(9)
        .font("Helvetica")
        .text(
          `Range: ${from || "All"} to ${to || "Present"} • Records: ${flat.length} • Include Demo: ${includeDemo ? "Yes" : "No"}`,
          36,
          42
        );

      let y = 84;
      doc.font("Helvetica-Bold").fontSize(8.5).fillColor("#0F172A");
      doc.text("Ref", 36, y, { width: 85 });
      doc.text("Type", 125, y, { width: 65 });
      doc.text("Customer", 195, y, { width: 130 });
      doc.text("Service", 330, y, { width: 95 });
      doc.text("Status", 430, y, { width: 110 });
      doc.text("Date", 545, y, { width: 75 });
      doc.text("Invoiced (PKR)", 625, y, { width: 95, align: "right" });
      y += 16;

      doc.font("Helvetica").fontSize(8);
      for (const row of flat.slice(0, 45)) {
        if (y > doc.page.height - 60) {
          doc.addPage();
          y = 40;
        }
        doc.text(row.Reference, 36, y, { width: 85 });
        doc.text(row.Demo, 125, y, { width: 65 });
        doc.text(row.Customer, 195, y, { width: 130 });
        doc.text(row.Service, 330, y, { width: 95 });
        doc.text(row.Status, 430, y, { width: 110 });
        doc.text(row.PreferredDate, 545, y, { width: 75 });
        doc.text(row.InvoicedPkr.toLocaleString("en-PK"), 625, y, {
          width: 95,
          align: "right",
        });
        y += 15;
      }

      doc.end();
    });

    return new NextResponse(new Uint8Array(pdfBuf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="kashif-cooling-report.pdf"`,
      },
    });
  }

  // Default CSV
  const headers = [
    "Reference",
    "Demo",
    "Customer",
    "Phone",
    "Service",
    "Appliance",
    "Area",
    "PreferredDate",
    "Status",
    "Technician",
    "InvoicedPkr",
    "CreatedAt",
  ] as const;
  const escape = (val: unknown) =>
    `"${String(val ?? "").replace(/"/g, '""')}"`;
  const csvLines = [
    headers.join(","),
    ...flat.map((row) => headers.map((h) => escape(row[h])).join(",")),
  ];

  return new NextResponse(csvLines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="kashif-cooling-report.csv"`,
    },
  });
}
