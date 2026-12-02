"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Search,
  Upload,
} from "lucide-react";
import { useState } from "react";
import { TIME_WINDOWS } from "@/lib/config";
import { PAK_PHONE_REGEX } from "@/lib/validation";
import { ServiceIcon } from "./ServiceIcon";

interface ServiceOption {
  slug: string;
  name: string;
  tagline: string;
  iconName: string;
}

interface AreaOption {
  id: string;
  name: string;
}

interface ConfirmationData {
  referenceCode: string;
  verificationPin: string;
  serviceName: string;
  preferredDate: string;
  preferredWindow: string;
  whatsappUrl: string;
  note: string;
}

export function BookingWizard({
  services,
  areas,
  initialServiceSlug,
}: {
  services: ServiceOption[];
  areas: AreaOption[];
  initialServiceSlug?: string;
}) {
  const defaultSlug =
    services.find((s) => s.slug === initialServiceSlug)?.slug ||
    services[0]?.slug ||
    "ac-service";

  const [step, setStep] = useState(1);
  const [serviceSlug, setServiceSlug] = useState(defaultSlug);
  const [applianceType, setApplianceType] = useState("");
  const [applianceBrand, setApplianceBrand] = useState("");
  const [applianceModel, setApplianceModel] = useState("");
  const [faultDescription, setFaultDescription] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [areaName, setAreaName] = useState(areas[0]?.name || "");
  const [address, setAddress] = useState("");
  const [preferredDate, setPreferredDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().slice(0, 10);
  });
  const [preferredWindow, setPreferredWindow] = useState<string>(TIME_WINDOWS[0]);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [websiteTrap, setWebsiteTrap] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationData | null>(
    null
  );

  const selectedService = services.find((s) => s.slug === serviceSlug);

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length > 3) {
      setError("You can attach at most 3 photos.");
      return;
    }
    for (const f of files) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) {
        setError("Only JPG, PNG, or WebP images are supported.");
        return;
      }
      if (f.size > 5 * 1024 * 1024) {
        setError("Each image must be 5 MB or smaller.");
        return;
      }
    }
    setError(null);
    setPhotos(files);
  }

  function nextStep() {
    setError(null);
    if (step === 1 && applianceType.trim().length < 2) {
      setError("Please specify your appliance type (e.g. 1.5 Ton Split AC).");
      return;
    }
    if (step === 2 && faultDescription.trim().length < 8) {
      setError("Please describe the fault or service needed (at least 8 characters).");
      return;
    }
    if (step === 3) {
      if (customerName.trim().length < 2) {
        setError("Please enter your full name.");
        return;
      }
      if (!PAK_PHONE_REGEX.test(customerPhone.trim())) {
        setError(
          "Please enter a valid Pakistani mobile number (e.g. 0321 5099156)."
        );
        return;
      }
      if (address.trim().length < 6) {
        setError("Please enter your service address.");
        return;
      }
    }
    setStep((s) => Math.min(4, s + 1));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!consentAccepted) {
      setError("Please accept the privacy and contact consent checkbox.");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("serviceSlug", serviceSlug);
      fd.append("applianceType", applianceType.trim());
      fd.append("applianceBrand", applianceBrand.trim());
      fd.append("applianceModel", applianceModel.trim());
      fd.append("faultDescription", faultDescription.trim());
      fd.append("customerName", customerName.trim());
      fd.append("customerPhone", customerPhone.trim());
      fd.append("customerEmail", customerEmail.trim());
      fd.append("areaName", areaName);
      fd.append("address", address.trim());
      fd.append("preferredDate", preferredDate);
      fd.append("preferredWindow", preferredWindow);
      fd.append("consentAccepted", String(consentAccepted));
      fd.append("websiteTrap", websiteTrap);
      photos.forEach((f) => fd.append("photos", f));

      const res = await fetch("/api/bookings", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as ConfirmationData & {
        error?: string;
        duplicateReference?: string;
      };

      if (!res.ok) {
        setError(
          json.duplicateReference
            ? `${json.error} (Existing reference: ${json.duplicateReference})`
            : json.error || "Unable to submit request."
        );
        return;
      }

      setConfirmation(json);
    } catch {
      setError("Network error while submitting request. Please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <div className="glass-card-strong rounded-3xl p-7 sm:p-10 space-y-6">
        <div className="flex items-center gap-3 text-emerald-400">
          <CheckCircle2 className="h-8 w-8 shrink-0" />
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#64D9FF]">
              Request Recorded
            </p>
            <h2 className="font-display text-2xl font-bold text-white">
              Quote &amp; Service Request Saved
            </h2>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#64D9FF]/35 bg-[#07142B]/80 p-5">
            <span className="text-xs text-[#C6D2E2]">
              Tracking Reference Code
            </span>
            <p className="mt-1 font-display text-2xl font-extrabold tracking-wider text-[#64D9FF]">
              {confirmation.referenceCode}
            </p>
          </div>
          <div className="rounded-2xl border border-[#64D9FF]/35 bg-[#07142B]/80 p-5">
            <span className="text-xs text-[#C6D2E2]">
              6-Digit Verification PIN
            </span>
            <p className="mt-1 font-display text-2xl font-extrabold tracking-widest text-white">
              {confirmation.verificationPin}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#64D9FF]/20 bg-[#102D63]/35 p-4 text-sm text-[#C6D2E2] space-y-1.5">
          <p>
            <strong className="text-white">Service:</strong>{" "}
            {confirmation.serviceName}
          </p>
          <p>
            <strong className="text-white">Preferred Slot:</strong>{" "}
            {confirmation.preferredDate} • {confirmation.preferredWindow}
          </p>
          <p className="text-xs text-amber-200/90 pt-1">{confirmation.note}</p>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href={`/track-request?ref=${encodeURIComponent(confirmation.referenceCode)}&pin=${encodeURIComponent(confirmation.verificationPin)}`}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-gradient-to-r from-[#009DFF] to-[#64D9FF] px-6 py-3 text-sm font-bold text-[#07142B]"
          >
            <Search className="h-4 w-4" />
            Track This Request
          </Link>
          <a
            href={confirmation.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/20 px-6 py-3 text-sm font-bold text-emerald-300 hover:bg-emerald-500/30 transition"
          >
            <MessageCircle className="h-4 w-4" />
            Send Details on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-card-strong rounded-3xl p-6 sm:p-9 space-y-8"
      noValidate
    >
      {/* Stepper Header */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { num: 1, label: "Service" },
          { num: 2, label: "Issue & Photos" },
          { num: 3, label: "Slot & Contact" },
          { num: 4, label: "Confirm" },
        ].map((item) => (
          <button
            key={item.num}
            type="button"
            onClick={() => item.num < step && setStep(item.num)}
            className={`rounded-xl px-2 py-2.5 text-left transition border ${
              step === item.num
                ? "border-[#64D9FF] bg-[#009DFF]/20 text-white"
                : step > item.num
                  ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-300 cursor-pointer"
                  : "border-[#64D9FF]/15 bg-[#07142B]/50 text-[#C6D2E2]/60 cursor-default"
            }`}
          >
            <span className="block text-[10px] font-bold uppercase tracking-wider">
              Step 0{item.num}
            </span>
            <span className="block text-xs font-semibold truncate">
              {item.label}
            </span>
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-400/45 bg-rose-500/15 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      {/* Step 1: Service Category & Appliance Type */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-white mb-3">
              1. Choose Service Category
            </label>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((svc) => {
                const active = svc.slug === serviceSlug;
                return (
                  <button
                    key={svc.slug}
                    type="button"
                    onClick={() => setServiceSlug(svc.slug)}
                    className={`rounded-2xl p-4 text-left border transition flex items-start gap-3 ${
                      active
                        ? "border-[#64D9FF] bg-[#009DFF]/20 shadow-[0_0_20px_rgba(0,157,255,0.2)]"
                        : "border-[#64D9FF]/15 bg-[#07142B]/55 hover:border-[#64D9FF]/40"
                    }`}
                  >
                    <div className="rounded-xl bg-[#102D63] p-2 text-[#64D9FF] shrink-0">
                      <ServiceIcon name={svc.iconName} className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="block text-sm font-bold text-white">
                        {svc.name}
                      </span>
                      <span className="block text-[11px] text-[#C6D2E2]/80 mt-0.5 line-clamp-2">
                        {svc.tagline}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="applianceType"
              className="block text-sm font-semibold text-white mb-2"
            >
              2. Appliance Type / Capacity *
            </label>
            <input
              id="applianceType"
              type="text"
              value={applianceType}
              onChange={(e) => setApplianceType(e.target.value)}
              placeholder="e.g., 1.5 Ton DC Inverter Split AC, No-Frost Double Door Fridge, Chest Freezer"
              className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B]/80 px-4 py-3 text-sm text-white placeholder-[#C6D2E2]/50 focus:border-[#64D9FF] focus:outline-none min-h-[46px]"
              required
            />
          </div>
        </div>
      )}

      {/* Step 2: Brand, Model, Fault, Optional Photos */}
      {step === 2 && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="applianceBrand"
                className="block text-sm font-semibold text-white mb-1.5"
              >
                Appliance Brand (optional)
              </label>
              <input
                id="applianceBrand"
                type="text"
                value={applianceBrand}
                onChange={(e) => setApplianceBrand(e.target.value)}
                placeholder="e.g., Gree, Haier, Dawlance, Orient"
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B]/80 px-4 py-3 text-sm text-white placeholder-[#C6D2E2]/50 focus:border-[#64D9FF] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="applianceModel"
                className="block text-sm font-semibold text-white mb-1.5"
              >
                Model / Tonnage Code (optional)
              </label>
              <input
                id="applianceModel"
                type="text"
                value={applianceModel}
                onChange={(e) => setApplianceModel(e.target.value)}
                placeholder="e.g., GS-18PITH / 1.5 Ton"
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B]/80 px-4 py-3 text-sm text-white placeholder-[#C6D2E2]/50 focus:border-[#64D9FF] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="faultDescription"
              className="block text-sm font-semibold text-white mb-1.5"
            >
              Fault Symptoms / Work Needed *
            </label>
            <textarea
              id="faultDescription"
              rows={4}
              value={faultDescription}
              onChange={(e) => setFaultDescription(e.target.value)}
              placeholder="Describe what is happening (e.g., indoor unit blowing warm air, E5 error code, water dripping, freezer frosting)..."
              className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B]/80 px-4 py-3 text-sm text-white placeholder-[#C6D2E2]/50 focus:border-[#64D9FF] focus:outline-none"
              required
            />
          </div>

          <div>
            <label
              htmlFor="photos"
              className="block text-sm font-semibold text-white mb-1.5"
            >
              Appliance Photos (optional, max 3 images, JPG/PNG/WebP ≤ 5 MB)
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-3 rounded-2xl border border-dashed border-[#64D9FF]/35 bg-[#07142B]/60 px-4 py-6 text-sm text-[#C6D2E2] hover:border-[#64D9FF]">
              <Upload className="h-5 w-5 text-[#64D9FF]" />
              <span>
                {photos.length > 0
                  ? `${photos.length} photo(s) selected: ${photos.map((p) => p.name).join(", ")}`
                  : "Tap to attach unit nameplate, error code, or installation spot photo"}
              </span>
              <input
                id="photos"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handlePhotoChange}
                className="sr-only"
              />
            </label>
          </div>
        </div>
      )}

      {/* Step 3: Contact, Address, Preferred Slot */}
      {step === 3 && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="customerName"
                className="block text-sm font-semibold text-white mb-1.5"
              >
                Full Name *
              </label>
              <input
                id="customerName"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B]/80 px-4 py-3 text-sm text-white focus:border-[#64D9FF] focus:outline-none"
                required
              />
            </div>
            <div>
              <label
                htmlFor="customerPhone"
                className="block text-sm font-semibold text-white mb-1.5"
              >
                Pakistani Mobile Number *
              </label>
              <input
                id="customerPhone"
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="03XX XXXXXXX or +923XXXXXXXXX"
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B]/80 px-4 py-3 text-sm text-white focus:border-[#64D9FF] focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="customerEmail"
                className="block text-sm font-semibold text-white mb-1.5"
              >
                Email (optional)
              </label>
              <input
                id="customerEmail"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B]/80 px-4 py-3 text-sm text-white focus:border-[#64D9FF] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="areaName"
                className="block text-sm font-semibold text-white mb-1.5"
              >
                Service Area *
              </label>
              <select
                id="areaName"
                value={areaName}
                onChange={(e) => setAreaName(e.target.value)}
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-4 py-3 text-sm text-white focus:border-[#64D9FF] focus:outline-none min-h-[46px]"
              >
                {areas.map((a) => (
                  <option key={a.id} value={a.name}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="address"
              className="block text-sm font-semibold text-white mb-1.5"
            >
              Street / House Address *
            </label>
            <input
              id="address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House/Flat #, Street, Block / Sector"
              className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B]/80 px-4 py-3 text-sm text-white focus:border-[#64D9FF] focus:outline-none"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="preferredDate"
                className="block text-sm font-semibold text-white mb-1.5"
              >
                Preferred Date *
              </label>
              <input
                id="preferredDate"
                type="date"
                value={preferredDate}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B]/80 px-4 py-3 text-sm text-white focus:border-[#64D9FF] focus:outline-none"
                required
              />
            </div>
            <div>
              <label
                htmlFor="preferredWindow"
                className="block text-sm font-semibold text-white mb-1.5"
              >
                Preferred Time Window *
              </label>
              <select
                id="preferredWindow"
                value={preferredWindow}
                onChange={(e) => setPreferredWindow(e.target.value)}
                className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B] px-4 py-3 text-sm text-white focus:border-[#64D9FF] focus:outline-none min-h-[46px]"
              >
                {TIME_WINDOWS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className="text-xs text-amber-200/85">
            Note: Your chosen window is recorded as a preference until confirmed
            by dispatch scheduling.
          </p>
        </div>
      )}

      {/* Step 4: Consent & Review */}
      {step === 4 && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#64D9FF]/25 bg-[#07142B]/75 p-5 space-y-2 text-sm text-[#C6D2E2]">
            <h3 className="font-display text-base font-bold text-white mb-2">
              Review Quote Request Summary
            </h3>
            <p>
              <strong className="text-white">Service:</strong>{" "}
              {selectedService?.name} — {applianceType}
            </p>
            <p>
              <strong className="text-white">Issue:</strong> {faultDescription}
            </p>
            <p>
              <strong className="text-white">Contact:</strong> {customerName} (
              {customerPhone})
            </p>
            <p>
              <strong className="text-white">Location:</strong> {address},{" "}
              {areaName}
            </p>
            <p>
              <strong className="text-white">Preferred Slot:</strong>{" "}
              {preferredDate} • {preferredWindow}
            </p>
          </div>

          {/* Anti-spam honeypot */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="websiteTrap">Website</label>
            <input
              id="websiteTrap"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={websiteTrap}
              onChange={(e) => setWebsiteTrap(e.target.value)}
            />
          </div>

          <label className="flex items-start gap-3 rounded-2xl border border-[#64D9FF]/20 bg-[#102D63]/30 p-4 cursor-pointer text-xs sm:text-sm text-[#C6D2E2]">
            <input
              type="checkbox"
              checked={consentAccepted}
              onChange={(e) => setConsentAccepted(e.target.checked)}
              className="mt-1 h-4 w-4 rounded accent-[#009DFF]"
              required
            />
            <span>
              I consent to Kashif Cooling Center (and showcase operator
              DigiFormation) storing my contact details, address, and optional
              appliance photos solely to process and track this quote/service
              request in accordance with the{" "}
              <Link href="/privacy" className="text-[#64D9FF] underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between gap-4 border-t border-[#64D9FF]/15 pt-5">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setStep((s) => s - 1);
            }}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#64D9FF]/30 bg-[#102D63]/40 px-5 text-sm font-semibold text-white hover:bg-[#102D63]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        ) : (
          <span />
        )}

        {step < 4 ? (
          <button
            type="button"
            onClick={nextStep}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#009DFF] to-[#64D9FF] px-6 text-sm font-bold text-[#07142B] hover:brightness-110 transition"
          >
            Continue
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-gradient-to-r from-[#009DFF] to-[#64D9FF] px-7 text-sm font-bold text-[#07142B] shadow-[0_0_25px_rgba(0,157,255,0.4)] hover:brightness-110 disabled:opacity-60 transition"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                Submit Quote Request
                <CheckCircle2 className="h-4 w-4" />
              </>
            )}
          </button>
        )}
      </div>
    </form>
  );
}
