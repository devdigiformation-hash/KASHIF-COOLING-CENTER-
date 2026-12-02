import type { Metadata } from "next";
import { BRAND } from "@/lib/config";

export const metadata: Metadata = {
  title: "Terms of Service (Editable Draft)",
  description:
    "Draft terms covering quote confirmation, scheduling preferences, and inspection-based estimates.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-xs font-semibold text-amber-200">
        EDITABLE DRAFT TERMS — Confirm service warranty &amp; visit-charge terms
        in Admin before public launch.
      </div>
      <h1 className="font-display text-3xl font-extrabold text-white">
        Terms of Service
      </h1>
      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-4 text-sm leading-relaxed text-[#C6D2E2]">
        <p>
          By submitting a service request on{" "}
          <strong className="text-white">{BRAND.name}</strong>, you acknowledge
          the following operational terms:
        </p>
        <h2 className="font-display text-lg font-bold text-white pt-2">
          1. Scheduling Preferences
        </h2>
        <p>
          Preferred dates and time windows submitted online are requests until
          confirmed by operations dispatch based on technician availability.
        </p>
        <h2 className="font-display text-lg font-bold text-white pt-2">
          2. Inspection &amp; Estimates
        </h2>
        <p>
          Online bookings request an inspection/quote rather than binding fixed
          online pricing. Final charges depend on on-site diagnosis, tonnage,
          piping, and customer-approved replacement parts in PKR.
        </p>
        <h2 className="font-display text-lg font-bold text-white pt-2">
          3. Warranty Confirmation
        </h2>
        <p>
          Any applicable service or parts warranty is subject to written
          confirmation on the finalized job invoice issued by management.
        </p>
      </div>
    </div>
  );
}
