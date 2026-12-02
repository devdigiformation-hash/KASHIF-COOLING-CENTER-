import type { Metadata } from "next";
import { BRAND } from "@/lib/config";

export const metadata: Metadata = {
  title: "Privacy Policy (Editable Draft)",
  description:
    "Draft privacy policy explaining consent, service request records, photo uploads, and customer data rights.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-xs font-semibold text-amber-200">
        EDITABLE DRAFT POLICY — Review and finalize legal entity details with
        business counsel before public launch.
      </div>
      <h1 className="font-display text-3xl font-extrabold text-white">
        Privacy Policy
      </h1>
      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-4 text-sm leading-relaxed text-[#C6D2E2]">
        <p>
          This platform for <strong className="text-white">{BRAND.name}</strong>{" "}
          (showcase built by {BRAND.creator.name}) collects only the information
          you submit voluntarily when requesting an appliance quote or service
          visit.
        </p>
        <h2 className="font-display text-lg font-bold text-white pt-2">
          1. Data Collected
        </h2>
        <p>
          Name, Pakistani mobile phone number, optional email, service area and
          street address, appliance details, fault notes, and optional appliance
          photographs.
        </p>
        <h2 className="font-display text-lg font-bold text-white pt-2">
          2. Purpose &amp; Consent
        </h2>
        <p>
          Submitted data is used strictly to schedule diagnostics, coordinate
          technician dispatch, provide itemized PKR estimates/invoices, and
          enable secure lookup via your unique reference code and PIN. Explicit
          consent is required on the booking form prior to submission.
        </p>
        <h2 className="font-display text-lg font-bold text-white pt-2">
          3. Security &amp; Retention
        </h2>
        <p>
          Public tracking uses non-sequential reference codes paired with
          hashed PIN or registered phone verification. Administrative access is
          protected by authenticated HTTP-only sessions and audit logging.
        </p>
      </div>
    </div>
  );
}
