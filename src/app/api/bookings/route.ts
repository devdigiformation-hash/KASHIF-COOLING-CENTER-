import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import {
  generateReferenceCode,
  generateVerificationPin,
  hashPin,
} from "@/lib/auth";
import { buildWhatsAppUrl } from "@/lib/config";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { getSiteConfig } from "@/lib/settings";
import { createBookingSchema, normalizePakPhone } from "@/lib/validation";

const ALLOWED_IMAGE_MIMES = new Map<string, string>([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);
const MAX_FILES = 3;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = checkRateLimit(`booking:${ip}`, 8, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error:
          "Too many booking attempts from this connection. Please wait a few minutes or message us on WhatsApp.",
      },
      { status: 429 }
    );
  }

  try {
    const contentType = req.headers.get("content-type") || "";
    let rawFields: Record<string, unknown> = {};
    const uploadedFiles: File[] = [];

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      for (const [key, value] of formData.entries()) {
        if (key === "photos" && value instanceof File && value.size > 0) {
          uploadedFiles.push(value);
        } else if (typeof value === "string") {
          rawFields[key] =
            key === "consentAccepted" ? value === "true" : value;
        }
      }
    } else {
      rawFields = (await req.json()) as Record<string, unknown>;
    }

    const parsed = createBookingSchema.safeParse(rawFields);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid booking details.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Validate date is not in the past (Asia/Karachi today)
    const todayPkt = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Karachi",
    }).format(new Date());
    if (data.preferredDate < todayPkt) {
      return NextResponse.json(
        { error: "Preferred date cannot be in the past." },
        { status: 400 }
      );
    }

    // Validate uploads
    if (uploadedFiles.length > MAX_FILES) {
      return NextResponse.json(
        { error: `Maximum ${MAX_FILES} appliance photos allowed.` },
        { status: 400 }
      );
    }

    for (const file of uploadedFiles) {
      if (!ALLOWED_IMAGE_MIMES.has(file.type)) {
        return NextResponse.json(
          { error: "Only JPG, PNG, and WebP images are allowed." },
          { status: 400 }
        );
      }
      if (file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: "Each uploaded image must be 5 MB or smaller." },
          { status: 400 }
        );
      }
    }

    // Verify service exists
    const service = await prisma.serviceCategory.findUnique({
      where: { slug: data.serviceSlug },
    });
    if (!service || !service.isActive) {
      return NextResponse.json(
        { error: "Selected service category is unavailable." },
        { status: 400 }
      );
    }

    const normalizedPhone = normalizePakPhone(data.customerPhone);

    // Duplicate submission protection within 2 minutes
    const twoMinsAgo = new Date(Date.now() - 2 * 60 * 1000);
    const recentDup = await prisma.serviceRequest.findFirst({
      where: {
        customerPhone: normalizedPhone,
        serviceSlug: data.serviceSlug,
        faultDescription: data.faultDescription.trim(),
        createdAt: { gte: twoMinsAgo },
      },
    });
    if (recentDup) {
      return NextResponse.json(
        {
          error:
            "A matching request was just submitted. Use your tracking reference or wait 2 minutes before submitting again.",
          duplicateReference: recentDup.referenceCode,
        },
        { status: 409 }
      );
    }

    // Save sanitized uploads (use /tmp on read-only serverless runtimes like Vercel)
    const savedPaths: string[] = [];
    if (uploadedFiles.length > 0) {
      const uploadDir = process.env.VERCEL
        ? path.join("/tmp", "uploads", "bookings")
        : path.join(process.cwd(), "public", "uploads", "bookings");
      await fs.mkdir(uploadDir, { recursive: true });
      for (const file of uploadedFiles) {
        const ext = ALLOWED_IMAGE_MIMES.get(file.type) || ".jpg";
        const filename = `${crypto.randomUUID()}${ext}`;
        const buf = Buffer.from(await file.arrayBuffer());
        await fs.writeFile(path.join(uploadDir, filename), buf);
        savedPaths.push(
          process.env.VERCEL
            ? `/tmp/uploads/bookings/${filename}`
            : `/uploads/bookings/${filename}`
        );
      }
    }

    // Generate unique reference code + 6-digit PIN
    let referenceCode = generateReferenceCode();
    for (let i = 0; i < 4; i++) {
      const exists = await prisma.serviceRequest.findUnique({
        where: { referenceCode },
        select: { id: true },
      });
      if (!exists) break;
      referenceCode = generateReferenceCode();
    }
    const pin = generateVerificationPin();

    const created = await prisma.serviceRequest.create({
      data: {
        referenceCode,
        verificationPinHash: hashPin(pin),
        customerName: data.customerName.trim(),
        customerPhone: normalizedPhone,
        customerEmail: data.customerEmail?.trim() || null,
        address: data.address.trim(),
        areaName: data.areaName.trim(),
        serviceSlug: data.serviceSlug,
        applianceType: data.applianceType.trim(),
        applianceBrand: data.applianceBrand?.trim() || null,
        applianceModel: data.applianceModel?.trim() || null,
        faultDescription: data.faultDescription.trim(),
        photoPathsJson: JSON.stringify(savedPaths),
        preferredDate: data.preferredDate,
        preferredWindow: data.preferredWindow,
        status: "NEW",
        priority: "STANDARD",
        isDemo: false,
        consentAccepted: true,
        timeline: {
          create: {
            status: "NEW",
            note: `Request submitted for ${service.name}. Preferred window: ${data.preferredDate} (${data.preferredWindow}) — awaiting dispatch confirmation.`,
            actorName: "Online Booking Portal",
            isCustomerVisible: true,
          },
        },
      },
    });

    const siteConfig = await getSiteConfig();
    const whatsappMessage = `Assalam-o-Alaikum, I submitted service request ${created.referenceCode} on Kashif Cooling Center (made by DigiFormation) for ${service.name} (${created.applianceType}). Preferred slot: ${created.preferredDate} ${created.preferredWindow}.`;

    return NextResponse.json(
      {
        ok: true,
        referenceCode: created.referenceCode,
        verificationPin: pin,
        status: created.status,
        serviceName: service.name,
        preferredDate: created.preferredDate,
        preferredWindow: created.preferredWindow,
        whatsappUrl: buildWhatsAppUrl(
          siteConfig.whatsappNumber,
          whatsappMessage
        ),
        note: "Your preferred slot is recorded and pending dispatch confirmation. No SMS/WhatsApp message was sent automatically — use the prefilled WhatsApp button below if you wish to message now.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Booking submission error:", err);
    return NextResponse.json(
      { error: "Failed to submit booking request. Please try again." },
      { status: 500 }
    );
  }
}
