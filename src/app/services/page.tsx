import type { Metadata } from "next";
import { ServicesCatalogueClient } from "@/components/ServicesCatalogueClient";
import { prisma } from "@/lib/prisma";
import { getSiteConfig } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services Catalogue",
  description:
    "Explore AC Service, AC Repair, AC Installation, Fridge Repair, Freezer Repair, Oven Repair, and Home Appliances Service at Kashif Cooling Center.",
};

export default async function ServicesPage() {
  const [services, siteConfig] = await Promise.all([
    prisma.serviceCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    getSiteConfig(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-3xl space-y-3">
        <span className="glass-pill inline-block rounded-full px-3.5 py-1 text-xs font-semibold text-[#64D9FF]">
          Service Directory
        </span>
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Cooling &amp; Home Appliance Services
        </h1>
        <p className="text-base text-[#C6D2E2] leading-relaxed">
          Browse each specialized service category, inspect diagnostic
          checklists, and request an inspection quote online.
        </p>
      </div>

      <ServicesCatalogueClient
        services={services}
        whatsappNumber={siteConfig.whatsappNumber}
      />
    </div>
  );
}
