import { NextRequest, NextResponse } from "next/server";
import { hashPin } from "@/lib/auth";
import { STATUS_LABELS, type RequestStatus } from "@/lib/config";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { normalizePakPhone, trackRequestSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = checkRateLimit(`track:${ip}`, 20, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many tracking attempts. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = trackRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid lookup inputs." },
        { status: 400 }
      );
    }

    const ref = parsed.data.referenceCode.toUpperCase();
    const verification = parsed.data.verification.trim();

    const record = await prisma.serviceRequest.findUnique({
      where: { referenceCode: ref },
      include: {
        assignedTech: { select: { name: true } },
        timeline: {
          where: { isCustomerVisible: true },
          orderBy: { createdAt: "asc" },
        },
        job: {
          select: {
            diagnosis: true,
            workPerformed: true,
            updatedAt: true,
          },
        },
        invoices: {
          where: { paymentStatus: { not: "VOID" } },
          orderBy: { issuedAt: "desc" },
          select: {
            id: true,
            invoiceNumber: true,
            subtotalPkr: true,
            taxAmountPkr: true,
            totalPkr: true,
            paymentStatus: true,
            issuedAt: true,
            isDemo: true,
          },
        },
      },
    });

    if (!record) {
      return NextResponse.json(
        { error: "No matching service request found for those credentials." },
        { status: 404 }
      );
    }

    const matchesPin = record.verificationPinHash === hashPin(verification);
    const normalizedInputPhone = normalizePakPhone(verification);
    const matchesPhone =
      normalizedInputPhone.length >= 10 &&
      normalizedInputPhone === record.customerPhone;

    if (!matchesPin && !matchesPhone) {
      return NextResponse.json(
        { error: "No matching service request found for those credentials." },
        { status: 404 }
      );
    }

    const service = await prisma.serviceCategory.findUnique({
      where: { slug: record.serviceSlug },
      select: { name: true },
    });

    return NextResponse.json({
      request: {
        referenceCode: record.referenceCode,
        isDemo: record.isDemo,
        status: record.status,
        statusLabel:
          STATUS_LABELS[record.status as RequestStatus] || record.status,
        serviceName: service?.name || record.serviceSlug,
        applianceType: record.applianceType,
        applianceBrand: record.applianceBrand,
        areaName: record.areaName,
        preferredDate: record.preferredDate,
        preferredWindow: record.preferredWindow,
        scheduledDate: record.scheduledDate,
        scheduledWindow: record.scheduledWindow,
        assignedTechName: record.assignedTech?.name || null,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
        timeline: record.timeline,
        jobSummary: record.job,
        invoices: record.invoices,
      },
    });
  } catch (err) {
    console.error("Track request error:", err);
    return NextResponse.json(
      { error: "Unable to look up request right now." },
      { status: 500 }
    );
  }
}
