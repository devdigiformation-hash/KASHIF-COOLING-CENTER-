"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  MessageCircle,
  Search,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Wrench,
} from "lucide-react";
import { BRAND, MEDIA_ASSETS, buildWhatsAppUrl } from "@/lib/config";
import type { SiteConfig } from "@/lib/settings";
import { AutoPlayVideoSection } from "./AutoPlayVideoSection";
import { FaqAccordion, type FaqEntry } from "./FaqAccordion";
import { ServiceIcon } from "./ServiceIcon";

const CoolingParticles3D = dynamic(
  () => import("./CoolingParticles3D").then((m) => m.CoolingParticles3D),
  { ssr: false }
);

export interface ServiceCardItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  shortDescription: string;
  estimatedRangeText: string;
  imageUrl: string;
  iconName: string;
}

export function HomeScrollytelling({
  services,
  faqs,
  siteConfig,
}: {
  services: ServiceCardItem[];
  faqs: FaqEntry[];
  siteConfig: SiteConfig;
}) {
  const heroWaUrl = buildWhatsAppUrl(siteConfig.whatsappNumber);

  return (
    <div className="relative perspective-stage">
      {/* ================================================================
          SECTION 1 — 100% CLEAN HERO VIDEO (NO TEXT, NO GLASS, NO OVERLAYS)
      ================================================================= */}
      <section
        aria-label="Kashif Cooling Center Storefront Video"
        className="w-full bg-[#07142B] border-b border-[#64D9FF]/15"
      >
        <div className="mx-auto w-full max-w-[1920px]">
          <AutoPlayVideoSection
            videoSrc={MEDIA_ASSETS.scene1.video}
            posterSrc={MEDIA_ASSETS.scene1.poster}
            alt={MEDIA_ASSETS.scene1.alt}
            priorityLoad={true}
            className="w-full aspect-video max-h-[82svh]"
          />
        </div>
      </section>

      {/* ================================================================
          SECTION 2 — BRAND & HERO CONTENT DIRECTLY BELOW THE HERO VIDEO
      ================================================================= */}
      <section
        aria-label="Kashif Cooling Center Introduction and Booking"
        className="relative overflow-hidden border-b border-[#64D9FF]/15 py-12 sm:py-16"
      >
        {/* Subtle 3D frost particles only behind the content section, never over footage */}
        <CoolingParticles3D
          density={75}
          className="absolute inset-0 z-0 opacity-75"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="glass-card-strong rounded-3xl p-6 sm:p-10 shadow-[0_24px_80px_rgba(0,0,0,0.55)]">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-3 rounded-2xl glass-pill px-3.5 py-2">
                  <img
                    src={MEDIA_ASSETS.logoPhoto}
                    alt="Kashif Cooling Center official emblem"
                    className="h-11 w-11 rounded-xl object-cover ring-1 ring-[#64D9FF]/50"
                  />
                  <div>
                    <span className="block font-display text-xs font-bold tracking-widest text-white uppercase">
                      {BRAND.name}
                    </span>
                    <span className="block text-[11px] font-medium text-[#64D9FF]">
                      {siteConfig.slogan}
                    </span>
                  </div>
                </div>

                <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl leading-[1.08]">
                  <span className="silver-gradient-text">
                    {siteConfig.heroTitle}
                  </span>
                </h1>

                <p className="text-sm leading-relaxed text-[#C6D2E2] sm:text-base max-w-2xl">
                  {siteConfig.heroSubtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/book-service"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-gradient-to-r from-[#009DFF] to-[#64D9FF] px-6 py-3 text-sm font-bold text-[#07142B] shadow-[0_0_30px_rgba(0,157,255,0.45)] hover:brightness-110 transition"
                  >
                    Book a Service
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href={heroWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-3 text-sm font-bold text-emerald-300 hover:bg-emerald-500/25 transition"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp {siteConfig.whatsappDisplay}
                  </a>
                  <Link
                    href="/services"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl glass-card px-5 py-3 text-sm font-semibold text-white hover:border-[#64D9FF]/60"
                  >
                    Explore Services
                  </Link>
                  <Link
                    href="/track-request"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-[#64D9FF]/30 bg-[#07142B]/70 px-4 py-3 text-sm font-medium text-[#F5FAFF] hover:border-[#64D9FF]/60 transition"
                  >
                    <Search className="h-4 w-4 text-[#64D9FF]" />
                    Track Request
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                <div className="rounded-2xl border border-[#64D9FF]/20 bg-[#07142B]/70 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#64D9FF]">
                    01 • Intake &amp; Tracking
                  </p>
                  <p className="text-sm font-semibold text-[#F5FAFF] mt-1">
                    Unique KCC Reference &amp; 6-Digit PIN
                  </p>
                  <p className="text-xs text-[#C6D2E2]/80 mt-0.5">
                    Submit your appliance fault and preferred visit slot online.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#64D9FF]/20 bg-[#07142B]/70 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#64D9FF]">
                    02 • Transparent Estimate
                  </p>
                  <p className="text-sm font-semibold text-[#F5FAFF] mt-1">
                    PKR Quote Approved Before Repair
                  </p>
                  <p className="text-xs text-[#C6D2E2]/80 mt-0.5">
                    Clear inspection diagnostics without surprise charges.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#64D9FF]/20 bg-[#07142B]/70 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#64D9FF]">
                    03 • Verified Handover
                  </p>
                  <p className="text-sm font-semibold text-[#F5FAFF] mt-1">
                    Itemized PKR PDF Invoice
                  </p>
                  <p className="text-xs text-[#C6D2E2]/80 mt-0.5">
                    Downloadable invoice &amp; full service history online.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 3 — SNOWFLAKE MOTIF + 3D GLASSMORPHISM SERVICE BENTO CARDS
      ================================================================= */}
      <section className="relative py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14 flex items-center justify-center gap-4">
            <div className="h-[1px] flex-1 cyan-light-line" />
            <div className="glass-pill flex h-12 w-12 items-center justify-center rounded-full shadow-[0_0_24px_rgba(100,217,255,0.28)]">
              <Snowflake className="h-5 w-5 text-[#64D9FF]" />
            </div>
            <div className="h-[1px] flex-1 cyan-light-line" />
          </div>

          <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#009DFF]/15 px-3 py-1 text-xs font-semibold text-[#64D9FF]">
                <Sparkles className="h-3.5 w-3.5" />
                Cooling &amp; Appliance Specialists
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Seven Dedicated Service Lines
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#C6D2E2]">
              Every glass service card connects directly to inspection
              checklists, direct WhatsApp enquiry, and online quote booking.
            </p>
          </div>

          {/* Glassmorphism 3D Bento Cards Grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <article
                key={service.id}
                className={`glass-card glass-3d-tilt group rounded-3xl overflow-hidden flex flex-col ${
                  index === 0 ? "lg:col-span-2 lg:grid lg:grid-cols-2" : ""
                }`}
              >
                <div
                  className={`relative overflow-hidden ${
                    index === 0 ? "min-h-[240px] lg:h-full" : "aspect-[16/10]"
                  }`}
                >
                  <img
                    src={service.imageUrl}
                    alt={service.name}
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#07142B]/85 via-transparent to-transparent" />
                  <div className="absolute left-4 top-4 glass-pill inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#64D9FF]">
                    <ServiceIcon name={service.iconName} className="h-4 w-4" />
                    <span>0{index + 1}</span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white group-hover:text-[#64D9FF] transition-colors">
                      {service.name}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-[#64D9FF]/90">
                      {service.tagline}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#C6D2E2]">
                      {service.shortDescription}
                    </p>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-[#64D9FF]/15 pt-4">
                    <p className="text-xs text-[#C6D2E2]/80">
                      {service.estimatedRangeText}
                    </p>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/services/${service.slug}`}
                        className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-xl border border-[#64D9FF]/30 bg-[#102D63]/50 px-3 text-xs font-semibold text-white hover:bg-[#102D63] transition"
                      >
                        Details
                      </Link>
                      <a
                        href={buildWhatsAppUrl(
                          siteConfig.whatsappNumber,
                          `Hello Kashi Cooling Center, I want to know more about ${service.name}.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`WhatsApp enquiry for ${service.name}`}
                        className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </a>
                      <Link
                        href={`/book-service?service=${service.slug}`}
                        className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1 rounded-xl bg-[#009DFF] px-3 text-xs font-bold text-[#07142B] hover:bg-[#64D9FF] transition"
                      >
                        Quote
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 4 — SCENE 2: AC + FRIDGE WORKMANSHIP (AUTO-PLAY ON ENTRY)
      ================================================================= */}
      <section
        aria-label="Workshop and Technician Workmanship"
        className="relative border-y border-[#64D9FF]/15 bg-[#050E20]/70 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="glass-card rounded-3xl p-2 shadow-2xl">
                <AutoPlayVideoSection
                  videoSrc={MEDIA_ASSETS.scene2.video}
                  posterSrc={MEDIA_ASSETS.scene2.poster}
                  alt={MEDIA_ASSETS.scene2.alt}
                  className="aspect-video w-full rounded-2xl"
                />
              </div>
              <p className="mt-2.5 text-xs text-[#C6D2E2]/70 flex items-center justify-between px-1">
                <span>Scene 02 / 03 • Automatic workshop playback</span>
                <span>Split AC + Stainless Refrigerator Service</span>
              </p>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <span className="glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold text-[#64D9FF]">
                <Wrench className="h-3.5 w-3.5" />
                Step 02 — Precision Diagnostics
              </span>
              <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
                Trained Technicians, Real Workshop Discipline
              </h2>
              <p className="text-sm leading-relaxed text-[#C6D2E2] sm:text-base">
                Whether servicing a wall-mounted split AC or inspecting a
                double-door refrigerator, our branded technician team follows a
                documented diagnostic sequence — protecting indoor walls,
                testing electrical draw, and checking pressure readings before
                suggesting parts.
              </p>

              <div className="grid gap-3">
                <div className="glass-card rounded-2xl p-4 flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-[#64D9FF] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Split AC &amp; Inverter Care
                    </h3>
                    <p className="text-xs text-[#C6D2E2] mt-0.5">
                      Coil sanitization, drain clearing, vacuuming &amp; leak
                      tests without shortcuts.
                    </p>
                  </div>
                </div>
                <div className="glass-card rounded-2xl p-4 flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-[#64D9FF] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Fridge, Deep Freezer &amp; Oven Bay
                    </h3>
                    <p className="text-xs text-[#C6D2E2] mt-0.5">
                      Dedicated diagnostic checks for defrost circuits, seals,
                      compressors, and heating elements.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid items-stretch gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 lg:order-2 glass-card-strong rounded-3xl p-7 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#64D9FF]">
                  Built-In Service Transparency
                </span>
                <h3 className="mt-2 font-display text-2xl font-bold text-white">
                  Track Every Stage Online
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#C6D2E2]">
                  Each online booking gets a non-sequential reference code and
                  6-digit PIN so you can verify dispatch confirmation,
                  technician assignment, diagnosis notes, and issued PKR
                  invoices anytime.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/track-request"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#009DFF] px-5 py-2.5 text-sm font-bold text-[#07142B] hover:bg-[#64D9FF] transition"
                >
                  Open Request Tracker
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 lg:order-1 grid gap-4 sm:grid-cols-2">
              <div className="glass-card rounded-2xl p-5 space-y-2.5">
                <CalendarClock className="h-6 w-6 text-[#64D9FF]" />
                <h4 className="font-display text-base font-bold text-white">
                  Preferred Window Scheduling
                </h4>
                <p className="text-xs leading-relaxed text-[#C6D2E2]">
                  Pick your preferred date and time block; dispatch confirms
                  slot availability with conflict checks.
                </p>
              </div>
              <div className="glass-card rounded-2xl p-5 space-y-2.5">
                <ClipboardCheck className="h-6 w-6 text-[#64D9FF]" />
                <h4 className="font-display text-base font-bold text-white">
                  Pre-Approval Estimates
                </h4>
                <p className="text-xs leading-relaxed text-[#C6D2E2]">
                  No surprise charges or fabricated flat rates — itemized PKR
                  estimates are confirmed before major work.
                </p>
              </div>
              <div className="glass-card rounded-2xl p-5 space-y-2.5">
                <FileSpreadsheet className="h-6 w-6 text-[#64D9FF]" />
                <h4 className="font-display text-base font-bold text-white">
                  Printable PDF Invoices
                </h4>
                <p className="text-xs leading-relaxed text-[#C6D2E2]">
                  Download your itemized service invoice directly from your
                  tracking portal once issued.
                </p>
              </div>
              <div className="glass-card rounded-2xl p-5 space-y-2.5">
                <ShieldCheck className="h-6 w-6 text-[#64D9FF]" />
                <h4 className="font-display text-base font-bold text-white">
                  Privacy-First Access
                </h4>
                <p className="text-xs leading-relaxed text-[#C6D2E2]">
                  Customer records require both your unique reference code and
                  PIN or registered mobile number.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 5 — SCENE 3: INVOICE + HANDSHAKE (AUTO-PLAY ON ENTRY)
      ================================================================= */}
      <section
        aria-label="Transparent Estimate and Customer Handover"
        className="relative py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-5">
              <span className="glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold text-[#64D9FF]">
                <ClipboardCheck className="h-3.5 w-3.5" />
                Step 03 — Clear Handover
              </span>
              <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
                Itemized PKR Billing &amp; Confident Handover
              </h2>
              <p className="text-sm leading-relaxed text-[#C6D2E2] sm:text-base">
                Every completed job concludes with a clear breakdown of labor,
                parts used, and applicable confirmation notes — reviewed
                together before sign-off and handshake.
              </p>

              <div className="glass-card rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between text-xs text-[#64D9FF] font-semibold uppercase tracking-wider">
                  <span>Sample Demo Tracker Ready</span>
                  <span>Try Live</span>
                </div>
                <p className="text-xs text-[#C6D2E2]">
                  Preview a complete customer tracking view &amp; downloadable
                  PDF invoice using demo reference{" "}
                  <code className="rounded bg-[#102D63] px-1.5 py-0.5 text-white">
                    KCC-DEMO2026
                  </code>{" "}
                  and PIN{" "}
                  <code className="rounded bg-[#102D63] px-1.5 py-0.5 text-white">
                    202600
                  </code>
                  .
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/book-service"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-gradient-to-r from-[#009DFF] to-[#64D9FF] px-6 py-3 text-sm font-bold text-[#07142B] shadow-[0_0_28px_rgba(0,157,255,0.4)] hover:brightness-110 transition"
                >
                  Request a Quote Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={heroWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-3 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/25 transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Now
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="glass-card rounded-3xl p-2 shadow-2xl">
                <AutoPlayVideoSection
                  videoSrc={MEDIA_ASSETS.scene3.video}
                  posterSrc={MEDIA_ASSETS.scene3.poster}
                  alt={MEDIA_ASSETS.scene3.alt}
                  objectPosition="center"
                  className="aspect-video w-full rounded-2xl"
                />
              </div>
              <p className="mt-2.5 text-xs text-[#C6D2E2]/70 flex items-center justify-between px-1">
                <span>
                  Scene 03 / 03 • Automatic invoice &amp; handover playback
                </span>
                <span>Verified Service Sign-Off</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          FAQ PREVIEW + FINAL CTA BAND
      ================================================================= */}
      <section className="border-t border-[#64D9FF]/15 bg-[#050E20]/80 py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="font-display text-3xl font-bold text-white">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-sm text-[#C6D2E2]">
              Clear answers on scheduling, quotes, warranties, and WhatsApp
              routing.
            </p>
          </div>
          <FaqAccordion items={faqs.slice(0, 4)} />
          <div className="mt-8 text-center">
            <Link
              href="/faq"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#64D9FF]/30 bg-[#102D63]/40 px-5 py-2.5 text-sm font-semibold text-[#64D9FF] hover:bg-[#102D63] transition"
            >
              View All FAQs
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
