import type { Metadata } from "next";
import { BookingWizard } from "@/components/BookingWizard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book a Service & Request Quote",
  description:
    "Submit an AC or home appliance service request online and receive a secure tracking reference and PIN.",
};

export default async function BookServicePage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const sp = await searchParams;
  const [services, areas] = await Promise.all([
    prisma.serviceCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { slug: true, name: true, tagline: true, iconName: true },
    }),
    prisma.coverageArea.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-3">
        <span className="glass-pill inline-block rounded-full px-3.5 py-1 text-xs font-semibold text-[#64D9FF]">
          Request Quote
        </span>
        <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
          Book a Service Inspection
        </h1>
        <p className="text-sm sm:text-base text-[#C6D2E2]">
          No online prepayment or guessed flat charges. Describe your appliance
          fault, pick a preferred time window, and track confirmation online.
        </p>
      </div>

      <BookingWizard
        services={services}
        areas={areas}
        initialServiceSlug={sp.service}
      />
    </div>
  );
}
