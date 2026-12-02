import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck, Wrench } from "lucide-react";
import { BRAND, MEDIA_ASSETS } from "@/lib/config";

export const metadata: Metadata = {
  title: "About & Service Process",
  description:
    "How Kashif Cooling Center approaches split AC, refrigerator, freezer, oven, and household appliance diagnostics from intake to invoice handover.",
};

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Online Intake & Reference PIN",
    body: "Submit appliance details, fault notes, and optional photos to receive a unique tracking code and PIN.",
  },
  {
    step: "02",
    title: "Dispatch Verification",
    body: "Operations checks technician availability for your preferred time window and confirms visit timing.",
  },
  {
    step: "03",
    title: "On-Site or Workshop Diagnostics",
    body: "Trained technicians test electrical draw, refrigerant pressures, sensors, and mechanical seals safely.",
  },
  {
    step: "04",
    title: "Itemized PKR Estimate Approval",
    body: "Clear quote presented in PKR before replacing parts or carrying out major repairs.",
  },
  {
    step: "05",
    title: "Completion, Testing & PDF Handover",
    body: "Post-service cooling verification, itemized invoice PDF, and documented job summary.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-4">
          <span className="glass-pill inline-block rounded-full px-3.5 py-1 text-xs font-semibold text-[#64D9FF]">
            About {BRAND.name}
          </span>
          <h1 className="font-display text-3xl font-extrabold text-white sm:text-5xl">
            Structured Cooling &amp; Appliance Care
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#C6D2E2]">
            {BRAND.name} brings disciplined workshop standards, branded
            uniforms, and transparent customer communication to everyday AC and
            home-appliance servicing in Pakistan.
          </p>
          <p className="text-xs leading-relaxed text-[#C6D2E2]/80">
            Note: No fabricated founding dates, fake partner badges, or
            invented customer counts are published on this platform. All active
            service terms, coverage zones, and estimates are managed directly
            through the operations admin panel.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/book-service"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-gradient-to-r from-[#009DFF] to-[#64D9FF] px-6 text-sm font-bold text-[#07142B]"
            >
              Book a Service
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/services"
              className="inline-flex min-h-[46px] items-center rounded-2xl glass-card px-5 text-sm font-semibold text-white"
            >
              Browse Services
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 glass-card rounded-3xl p-2">
          <img
            src={MEDIA_ASSETS.scene1.poster}
            alt={MEDIA_ASSETS.scene1.alt}
            className="w-full rounded-2xl object-cover aspect-video"
          />
        </div>
      </div>

      <section className="space-y-6">
        <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
          <Wrench className="h-5 w-5 text-[#64D9FF]" />
          Our 5-Step Service Process
        </h2>
        <div className="grid gap-4 md:grid-cols-5">
          {WORKFLOW_STEPS.map((item) => (
            <div key={item.step} className="glass-card rounded-2xl p-5 space-y-2">
              <span className="font-display text-xs font-bold text-[#64D9FF]">
                STEP {item.step}
              </span>
              <h3 className="font-display text-base font-bold text-white">
                {item.title}
              </h3>
              <p className="text-xs leading-relaxed text-[#C6D2E2]">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="glass-card-strong rounded-3xl p-7 grid gap-6 sm:grid-cols-2">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-[#64D9FF] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display text-base font-bold text-white">
              Multi-Appliance Coverage
            </h3>
            <p className="text-sm text-[#C6D2E2] mt-1">
              Wall-mounted split ACs, DC inverters, refrigerators, deep
              freezers, microwave &amp; cooking ovens, and supported household
              appliances.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-[#64D9FF] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display text-base font-bold text-white">
              Independent Brand Integrity
            </h3>
            <p className="text-sm text-[#C6D2E2] mt-1">
              Appliance brands visible in workshop imagery remain trademarks of
              their respective manufacturers; no unauthorized dealership or
              OEM affiliation is claimed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
