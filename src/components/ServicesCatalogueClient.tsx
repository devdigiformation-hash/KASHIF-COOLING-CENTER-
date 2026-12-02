"use client";

import Link from "next/link";
import { ArrowRight, MessageCircle, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { BRAND, buildWhatsAppUrl } from "@/lib/config";
import { ServiceIcon } from "./ServiceIcon";

interface ServiceItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  shortDescription: string;
  estimatedRangeText: string;
  imageUrl: string;
  iconName: string;
  commonFaultsJson: string;
}

const FILTER_TABS = [
  { key: "ALL", label: "All Services" },
  { key: "ac", label: "Air Conditioners" },
  { key: "cooling", label: "Fridge & Freezers" },
  { key: "kitchen", label: "Ovens & Appliances" },
] as const;

export function ServicesCatalogueClient({
  services,
  whatsappNumber = BRAND.creator.whatsappNumber,
}: {
  services: ServiceItem[];
  whatsappNumber?: string;
}) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<(typeof FILTER_TABS)[number]["key"]>("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((s) => {
      if (tab === "ac" && !s.slug.startsWith("ac-")) return false;
      if (
        tab === "cooling" &&
        s.slug !== "fridge-repair" &&
        s.slug !== "freezer-repair"
      )
        return false;
      if (
        tab === "kitchen" &&
        s.slug !== "oven-repair" &&
        s.slug !== "home-appliances"
      )
        return false;

      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q) ||
        s.shortDescription.toLowerCase().includes(q) ||
        s.commonFaultsJson.toLowerCase().includes(q)
      );
    });
  }, [query, services, tab]);

  return (
    <div className="space-y-8">
      <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64D9FF]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search AC, fridge, freezer, oven, water leak..."
            aria-label="Search services"
            className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B]/80 py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#C6D2E2]/55 focus:border-[#64D9FF] focus:outline-none min-h-[44px]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTER_TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`min-h-[40px] rounded-xl px-3.5 text-xs font-semibold transition ${
                tab === item.key
                  ? "bg-[#009DFF] text-[#07142B]"
                  : "border border-[#64D9FF]/20 bg-[#102D63]/40 text-[#C6D2E2] hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center">
          <p className="font-display text-lg font-bold text-white">
            No matching service found
          </p>
          <p className="mt-2 text-sm text-[#C6D2E2]">
            Try clearing your search or submit a custom request under Home
            Appliances Service.
          </p>
          <Link
            href="/book-service?service=home-appliances"
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#009DFF] px-5 py-2.5 text-sm font-bold text-[#07142B]"
          >
            Submit Custom Appliance Enquiry
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <article
              key={s.id}
              className="glass-card group rounded-3xl overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <img
                  src={s.imageUrl}
                  alt={s.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07142B]/85 via-transparent to-transparent" />
                <div className="absolute left-4 top-4 glass-pill rounded-xl p-2 text-[#64D9FF]">
                  <ServiceIcon name={s.iconName} className="h-5 w-5" />
                </div>
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-white">
                    {s.name}
                  </h2>
                  <p className="mt-1 text-xs font-semibold text-[#64D9FF]">
                    {s.tagline}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#C6D2E2]">
                    {s.shortDescription}
                  </p>
                </div>
                <div className="mt-5 space-y-3 border-t border-[#64D9FF]/15 pt-4">
                  <p className="text-xs text-[#C6D2E2]/80">
                    {s.estimatedRangeText}
                  </p>
                  <div className="flex gap-2">
                    <Link
                      href={`/services/${s.slug}`}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-xl border border-[#64D9FF]/30 bg-[#102D63]/50 px-3 text-xs font-semibold text-white hover:bg-[#102D63]"
                    >
                      Checklist
                    </Link>
                    <a
                      href={buildWhatsAppUrl(
                        whatsappNumber,
                        `Hello Kashi Cooling Center, I want to enquire about ${s.name}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`WhatsApp enquiry for ${s.name}`}
                      className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </a>
                    <Link
                      href={`/book-service?service=${s.slug}`}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1 rounded-xl bg-[#009DFF] px-3 text-xs font-bold text-[#07142B] hover:bg-[#64D9FF]"
                    >
                      Book Now
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
