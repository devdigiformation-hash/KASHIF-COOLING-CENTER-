import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, hasRole, logAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSiteConfig } from "@/lib/settings";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [siteConfig, services, faqs, areas] = await Promise.all([
    getSiteConfig(),
    prisma.serviceCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.faqItem.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.coverageArea.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return NextResponse.json({ siteConfig, services, faqs, areas });
}

export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!hasRole(session, ["OWNER", "MANAGER"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json()) as {
    settings?: Record<string, string>;
    faqCreate?: { question: string; answer: string; category: string };
    faqDeleteId?: string;
    serviceUpdate?: {
      id: string;
      shortDescription?: string;
      estimatedRangeText?: string;
      isActive?: boolean;
    };
    areaCreate?: { name: string; city: string };
  };

  if (body.settings) {
    for (const [key, value] of Object.entries(body.settings)) {
      await prisma.siteSetting.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) },
      });
    }
    await logAudit({
      actorId: session!.userId,
      actorEmail: session!.email,
      action: "UPDATE_SITE_SETTINGS",
      entityType: "SiteSetting",
      entityId: "global",
      details: { keys: Object.keys(body.settings) },
    });
  }

  if (body.faqCreate?.question && body.faqCreate?.answer) {
    const count = await prisma.faqItem.count();
    await prisma.faqItem.create({
      data: {
        question: body.faqCreate.question.trim(),
        answer: body.faqCreate.answer.trim(),
        category: body.faqCreate.category?.trim() || "General",
        sortOrder: count + 1,
      },
    });
  }

  if (body.faqDeleteId) {
    await prisma.faqItem.delete({ where: { id: body.faqDeleteId } });
  }

  if (body.serviceUpdate?.id) {
    await prisma.serviceCategory.update({
      where: { id: body.serviceUpdate.id },
      data: {
        ...(body.serviceUpdate.shortDescription !== undefined
          ? { shortDescription: body.serviceUpdate.shortDescription }
          : {}),
        ...(body.serviceUpdate.estimatedRangeText !== undefined
          ? { estimatedRangeText: body.serviceUpdate.estimatedRangeText }
          : {}),
        ...(body.serviceUpdate.isActive !== undefined
          ? { isActive: body.serviceUpdate.isActive }
          : {}),
      },
    });
  }

  if (body.areaCreate?.name) {
    const count = await prisma.coverageArea.count();
    await prisma.coverageArea.create({
      data: {
        name: body.areaCreate.name.trim(),
        city: body.areaCreate.city?.trim() || "Lahore",
        sortOrder: count + 1,
      },
    });
  }

  return NextResponse.json({ ok: true });
}
