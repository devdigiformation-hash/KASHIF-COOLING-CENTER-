import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  MessageCircle,
  ShieldAlert,
} from "lucide-react";
import { ServiceIcon } from "@/components/ServiceIcon";
import { buildWhatsAppUrl } from "@/lib/config";
import { prisma } from "@/lib/prisma";
import { getSiteConfig } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await prisma.serviceCategory.findUnique({ where: { slug } });
  if (!service) return { title: "Service Not Found" };
  return {
    title: service.name,
    description: service.shortDescription,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await prisma.serviceCategory.findUnique({
    where: { slug },
  });

  if (!service || !service.isActive) {
    notFound();
  }

  const checklist = JSON.parse(service.checklistJson) as string[];
  const faults = JSON.parse(service.commonFaultsJson) as string[];
  const units = JSON.parse(service.supportedUnitsJson) as string[];

  const [otherServices, siteConfig] = await Promise.all([
    prisma.serviceCategory.findMany({
      where: { isActive: true, slug: { not: slug } },
      orderBy: { sortOrder: "asc" },
      take: 3,
    }),
    getSiteConfig(),
  ]);
  const serviceWaUrl = buildWhatsAppUrl(
    siteConfig.whatsappNumber,
    `Hello Kashi Cooling Center, I want to know more about ${service.name}.`
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div>
        <Link
          href="/services"
          className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-[#64D9FF] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Services
        </Link>
      </div>

      {/* Hero Split Card */}
      <div className="glass-card-strong rounded-3xl overflow-hidden grid lg:grid-cols-12">
        <div className="lg:col-span-6 relative min-h-[260px]">
          <img
            src={service.imageUrl}
            alt={service.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07142B]/80 via-transparent to-transparent" />
        </div>
        <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="glass-pill inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-[#64D9FF]">
              <ServiceIcon name={service.iconName} className="h-4 w-4" />
              {service.tagline}
            </div>
            <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
              {service.name}
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-[#C6D2E2]">
              {service.fullDescription}
            </p>
          </div>

          <div className="space-y-4 border-t border-[#64D9FF]/15 pt-5">
            <div className="rounded-xl border border-[#64D9FF]/25 bg-[#07142B]/70 px-4 py-3 text-xs text-[#C6D2E2]">
              <strong className="text-[#64D9FF]">Quote &amp; Pricing:</strong>{" "}
              {service.estimatedRangeText} — itemized in PKR before paid work
              begins.
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/book-service?service=${service.slug}`}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-gradient-to-r from-[#009DFF] to-[#64D9FF] px-6 py-3 text-sm font-bold text-[#07142B] shadow-[0_0_25px_rgba(0,157,255,0.4)] hover:brightness-110 transition"
              >
                Request Quote &amp; Book
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={serviceWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-3 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/25 transition"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Enquiry
              </a>
              <Link
                href="/track-request"
                className="inline-flex min-h-[48px] items-center rounded-2xl border border-[#64D9FF]/30 bg-[#102D63]/40 px-5 py-3 text-sm font-semibold text-white"
              >
                Track Existing Request
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Home Appliances explicit confirmation banner */}
      {service.slug === "home-appliances" && (
        <div className="glass-card rounded-2xl border-amber-400/35 p-5 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-amber-300 shrink-0 mt-0.5" />
          <div className="text-sm text-[#F5FAFF]">
            <strong className="text-amber-300">
              Supported-Appliance Confirmation:
            </strong>{" "}
            Because household electronics vary widely by brand and board
            availability, please enter your exact appliance type, brand, and
            model in the booking form. Dispatch confirms supportability before
            scheduling a visit.
          </div>
        </div>
      )}

      {/* Checklist, Common Faults, Supported Units */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-[#64D9FF]">
            <ClipboardList className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-white">
              Inspection Checklist
            </h2>
          </div>
          <ul className="space-y-3">
            {checklist.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm text-[#C6D2E2]"
              >
                <CheckCircle2 className="h-4 w-4 text-[#64D9FF] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-[#64D9FF]">
            <AlertCircle className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-white">
              Common Issues Handled
            </h2>
          </div>
          <ul className="space-y-3">
            {faults.map((item) => (
              <li
                key={item}
                className="rounded-xl border border-[#64D9FF]/15 bg-[#07142B]/55 px-3.5 py-2.5 text-sm text-[#C6D2E2]"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-card rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-white">
            Supported Configurations
          </h2>
          <ul className="space-y-2.5">
            {units.map((u) => (
              <li
                key={u}
                className="rounded-xl border border-[#64D9FF]/20 bg-[#102D63]/35 px-3.5 py-2.5 text-sm font-medium text-[#F5FAFF]"
              >
                {u}
              </li>
            ))}
          </ul>
          <p className="text-xs text-[#C6D2E2]/75 pt-2">
            No fabricated brand authorizations: all manufacturer logos shown in
            workshop footage belong to their respective owners.
          </p>
        </div>
      </div>

      {/* Related Services */}
      <div className="space-y-5 pt-4">
        <h2 className="font-display text-2xl font-bold text-white">
          Explore Other Services
        </h2>
        <div className="grid gap-5 sm:grid-cols-3">
          {otherServices.map((item) => (
            <Link
              key={item.id}
              href={`/services/${item.slug}`}
              className="glass-card rounded-2xl p-5 hover:border-[#64D9FF]/50 transition block"
            >
              <h3 className="font-display text-base font-bold text-white">
                {item.name}
              </h3>
              <p className="mt-1 text-xs text-[#C6D2E2] line-clamp-2">
                {item.shortDescription}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
