import { HomeScrollytelling } from "@/components/HomeScrollytelling";
import { prisma } from "@/lib/prisma";
import { getSiteConfig } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [services, faqs, siteConfig] = await Promise.all([
    prisma.serviceCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        tagline: true,
        shortDescription: true,
        estimatedRangeText: true,
        imageUrl: true,
        iconName: true,
      },
    }),
    prisma.faqItem.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        question: true,
        answer: true,
        category: true,
      },
    }),
    getSiteConfig(),
  ]);

  return (
    <HomeScrollytelling
      services={services}
      faqs={faqs}
      siteConfig={siteConfig}
    />
  );
}
