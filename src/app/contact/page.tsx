import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  Clock,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { BRAND, buildWhatsAppUrl } from "@/lib/config";
import { getSiteConfig } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Showcase Routing",
  description:
    "Contact Kashif Cooling Center showcase platform (routed via DigiFormation). Reach out via WhatsApp or online service booking.",
};

export default async function ContactPage() {
  const siteConfig = await getSiteConfig();
  const waUrl = buildWhatsAppUrl(siteConfig.whatsappNumber);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-3">
        <span className="glass-pill inline-block rounded-full px-3.5 py-1 text-xs font-semibold text-[#64D9FF]">
          Contact &amp; Showcase Routing
        </span>
        <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
          Reach {BRAND.name}
        </h1>
        <p className="text-sm sm:text-base text-[#C6D2E2] max-w-2xl">
          This showcase build preserves{" "}
          <strong className="text-white">{BRAND.name}</strong> as the service
          brand while routing digital enquiries and WhatsApp contact to{" "}
          <strong className="text-[#64D9FF]">{BRAND.creator.name}</strong>{" "}
          pending owner verification prior to public launch.
        </p>
      </div>

      <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 flex items-start gap-3 text-sm text-amber-200">
        <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-amber-300" />
        <div>
          <strong className="text-amber-300">
            WhatsApp &amp; Contact Routing:
          </strong>{" "}
          WhatsApp enquiries connect directly to {siteConfig.whatsappDisplay} (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-white"
          >
            https://wa.me/{siteConfig.whatsappNumber}
          </a>
          ). Confirm any updated shop address inside Admin Settings before
          additional regional launches.
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="glass-card-strong rounded-3xl p-7 space-y-5">
          <h2 className="font-display text-xl font-bold text-white">
            Direct WhatsApp &amp; Digital Hub
          </h2>
          <div className="space-y-4 text-sm text-[#C6D2E2]">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-2xl border border-emerald-400/35 bg-emerald-500/15 px-5 py-4 text-emerald-200 hover:bg-emerald-500/25 transition min-h-[54px]"
            >
              <span className="flex items-center gap-3 font-semibold">
                <MessageCircle className="h-5 w-5 text-emerald-400" />
                WhatsApp: {siteConfig.whatsappDisplay}
              </span>
              <ExternalLink className="h-4 w-4" />
            </a>

            <a
              href={BRAND.creator.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-2xl border border-[#64D9FF]/25 bg-[#07142B]/70 px-5 py-4 hover:border-[#64D9FF]/60 transition min-h-[54px]"
            >
              <span className="flex items-center gap-3">
                <Globe className="h-5 w-5 text-[#64D9FF]" />
                <span>
                  <strong className="block text-white">
                    {BRAND.creator.name} Official Website
                  </strong>
                  <span className="text-xs text-[#64D9FF]">
                    {BRAND.creator.website}
                  </span>
                </span>
              </span>
              <ExternalLink className="h-4 w-4 text-[#64D9FF]" />
            </a>

            <a
              href={BRAND.creator.linktree}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-2xl border border-[#64D9FF]/25 bg-[#07142B]/70 px-5 py-4 hover:border-[#64D9FF]/60 transition min-h-[54px]"
            >
              <span className="flex items-center gap-3">
                <ExternalLink className="h-5 w-5 text-[#64D9FF]" />
                <span>
                  <strong className="block text-white">
                    {BRAND.creator.name} Link Hub
                  </strong>
                  <span className="text-xs text-[#64D9FF]">
                    {BRAND.creator.linktree}
                  </span>
                </span>
              </span>
              <ExternalLink className="h-4 w-4 text-[#64D9FF]" />
            </a>

            {siteConfig.contactEmail && (
              <div className="flex items-center gap-3 rounded-2xl border border-[#64D9FF]/25 bg-[#07142B]/70 px-5 py-4">
                <Mail className="h-5 w-5 text-[#64D9FF]" />
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="text-white hover:underline"
                >
                  {siteConfig.contactEmail}
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="glass-card rounded-3xl p-7 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-white">
              Hours &amp; Sample Location
            </h2>
            <div className="flex items-start gap-3 text-sm text-[#C6D2E2]">
              <Clock className="h-5 w-5 text-[#64D9FF] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Service Hours</p>
                <p>{siteConfig.operatingHours}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm text-[#C6D2E2]">
              <MapPin className="h-5 w-5 text-[#64D9FF] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">
                  {siteConfig.sampleAddress}
                </p>
                <p className="text-xs text-amber-300 mt-0.5">
                  {siteConfig.sampleAddressNotice}
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-[#64D9FF]/15 pt-5 space-y-3">
            <p className="text-xs text-[#C6D2E2]">
              Prefer structured online intake with a reference PIN and timeline?
            </p>
            <Link
              href="/book-service"
              className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#009DFF] to-[#64D9FF] px-5 text-sm font-bold text-[#07142B]"
            >
              Open Online Service Booking Form
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
