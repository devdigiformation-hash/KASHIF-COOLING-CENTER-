import Link from "next/link";
import { ExternalLink, MapPin, MessageCircle } from "lucide-react";
import { BRAND, buildWhatsAppUrl } from "@/lib/config";
import type { SiteConfig } from "@/lib/settings";
import { BrandMark } from "./BrandMark";

export function Footer({ siteConfig }: { siteConfig: SiteConfig }) {
  const waUrl = buildWhatsAppUrl(siteConfig.whatsappNumber);

  return (
    <footer className="border-t border-[#64D9FF]/15 bg-[#050E20] text-[#C6D2E2]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <BrandMark className="h-10 w-10 shrink-0" />
              <div>
                <p className="font-display text-base font-bold text-white">
                  {BRAND.name}
                </p>
                <p className="text-xs text-[#64D9FF]">{siteConfig.slogan}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#C6D2E2]/85">
              Modern Pakistani AC & home-appliance service showcase covering split AC
              cleaning, repair, installation, refrigerators, deep freezers, and ovens.
            </p>
            <div className="rounded-xl border border-[#64D9FF]/20 bg-[#102D63]/30 p-3 text-xs leading-relaxed">
              <span className="font-semibold text-[#64D9FF] block mb-1">
                Showcase Notice
              </span>
              {siteConfig.noticeBanner}
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-4">
              Services
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/services/ac-service" className="hover:text-[#64D9FF] transition">
                  AC Service & Jet Wash
                </Link>
              </li>
              <li>
                <Link href="/services/ac-repair" className="hover:text-[#64D9FF] transition">
                  AC Repair & Diagnostics
                </Link>
              </li>
              <li>
                <Link href="/services/ac-installation" className="hover:text-[#64D9FF] transition">
                  AC Installation & Shifting
                </Link>
              </li>
              <li>
                <Link href="/services/fridge-repair" className="hover:text-[#64D9FF] transition">
                  Fridge Repair
                </Link>
              </li>
              <li>
                <Link href="/services/freezer-repair" className="hover:text-[#64D9FF] transition">
                  Deep Freezer Repair
                </Link>
              </li>
              <li>
                <Link href="/services/oven-repair" className="hover:text-[#64D9FF] transition">
                  Oven & Microwave Repair
                </Link>
              </li>
              <li>
                <Link href="/services/home-appliances" className="hover:text-[#64D9FF] transition">
                  Home Appliances Service
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-4">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/book-service" className="hover:text-[#64D9FF] transition">
                  Book a Service Request
                </Link>
              </li>
              <li>
                <Link href="/track-request" className="hover:text-[#64D9FF] transition">
                  Track Active Request
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#64D9FF] transition">
                  About & Workflow
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#64D9FF] transition">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#64D9FF] transition">
                  Contact & Showcase Routing
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#64D9FF] transition">
                  Privacy Policy (Draft)
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#64D9FF] transition">
                  Terms of Service (Draft)
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Showcase Contact (DigiFormation)
            </h3>
            <div className="space-y-2.5 text-sm">
              <p className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#64D9FF] shrink-0 mt-0.5" />
                <span>
                  {siteConfig.sampleAddress}
                  <span className="block text-xs text-amber-300/90">
                    {siteConfig.sampleAddressNotice}
                  </span>
                </span>
              </p>
              <p className="text-xs text-[#C6D2E2]/80">
                Hours: {siteConfig.operatingHours}
              </p>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2.5 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/25 transition min-h-[44px]"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp: {siteConfig.whatsappDisplay}
              </a>
              {siteConfig.contactEmail && (
                <p className="text-sm">
                  Email:{" "}
                  <a
                    href={`mailto:${siteConfig.contactEmail}`}
                    className="text-[#64D9FF] hover:underline"
                  >
                    {siteConfig.contactEmail}
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[#64D9FF]/15 pt-6 text-xs text-[#C6D2E2]/80 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. All appliance brands shown in
            media remain property of their respective owners; no manufacturer endorsement
            is implied.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={BRAND.creator.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#64D9FF] hover:underline"
            >
              Made by {BRAND.creator.name}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href={BRAND.creator.linktree}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#C6D2E2] hover:text-white"
            >
              DigiFormation Link Hub
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
