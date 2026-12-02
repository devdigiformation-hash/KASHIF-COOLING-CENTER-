"use client";

import {
  CheckCircle2,
  Clock,
  FileDown,
  Loader2,
  MessageCircle,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { BRAND, buildWhatsAppUrl, STATUS_LABELS, type RequestStatus } from "@/lib/config";

interface TrackedRequest {
  referenceCode: string;
  isDemo: boolean;
  status: string;
  statusLabel: string;
  serviceName: string;
  applianceType: string;
  applianceBrand: string | null;
  areaName: string;
  preferredDate: string;
  preferredWindow: string;
  scheduledDate: string | null;
  scheduledWindow: string | null;
  assignedTechName: string | null;
  createdAt: string;
  timeline: Array<{
    id: string;
    status: string;
    note: string;
    actorName: string;
    createdAt: string;
  }>;
  jobSummary: {
    diagnosis: string;
    workPerformed: string;
  } | null;
  invoices: Array<{
    id: string;
    invoiceNumber: string;
    subtotalPkr: number;
    taxAmountPkr: number;
    totalPkr: number;
    paymentStatus: string;
    issuedAt: string;
    isDemo: boolean;
  }>;
}

const ORDERED_MILESTONES: RequestStatus[] = [
  "NEW",
  "CONTACTING",
  "ESTIMATE_PENDING",
  "SCHEDULED",
  "TECHNICIAN_ASSIGNED",
  "IN_PROGRESS",
  "COMPLETED",
];

export function TrackRequestClient({
  initialRef = "",
  initialPin = "",
}: {
  initialRef?: string;
  initialPin?: string;
}) {
  const [referenceCode, setReferenceCode] = useState(initialRef);
  const [verification, setVerification] = useState(initialPin);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackedRequest | null>(null);

  async function lookup(refVal: string, verVal: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referenceCode: refVal.trim(),
          verification: verVal.trim(),
        }),
      });
      const json = (await res.json()) as {
        request?: TrackedRequest;
        error?: string;
      };
      if (!res.ok || !json.request) {
        setResult(null);
        setError(json.error || "Unable to locate request.");
        return;
      }
      setResult(json.request);
    } catch {
      setError("Network error while looking up request.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialRef && initialPin) {
      void lookup(initialRef, initialPin);
    }
  }, [initialPin, initialRef]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    void lookup(referenceCode, verification);
  }

  const activeIdx = result
    ? ORDERED_MILESTONES.indexOf(result.status as RequestStatus)
    : -1;

  return (
    <div className="space-y-8">
      <form
        onSubmit={onSubmit}
        className="glass-card-strong rounded-3xl p-6 sm:p-8 space-y-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="refCode"
              className="block text-sm font-semibold text-white mb-1.5"
            >
              Service Reference Code *
            </label>
            <input
              id="refCode"
              type="text"
              value={referenceCode}
              onChange={(e) => setReferenceCode(e.target.value.toUpperCase())}
              placeholder="e.g. KCC-DEMO2026"
              className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B]/80 px-4 py-3 text-sm text-white uppercase tracking-wider focus:border-[#64D9FF] focus:outline-none min-h-[46px]"
              required
            />
          </div>
          <div>
            <label
              htmlFor="verification"
              className="block text-sm font-semibold text-white mb-1.5"
            >
              6-Digit PIN or Registered Mobile *
            </label>
            <input
              id="verification"
              type="text"
              value={verification}
              onChange={(e) => setVerification(e.target.value)}
              placeholder="e.g. 202600 or 03001234567"
              className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B]/80 px-4 py-3 text-sm text-white focus:border-[#64D9FF] focus:outline-none min-h-[46px]"
              required
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              setReferenceCode("KCC-DEMO2026");
              setVerification("202600");
              void lookup("KCC-DEMO2026", "202600");
            }}
            className="text-xs font-semibold text-[#64D9FF] hover:underline"
          >
            Load DEMO Record (KCC-DEMO2026 / PIN 202600)
          </button>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#009DFF] to-[#64D9FF] px-6 text-sm font-bold text-[#07142B] hover:brightness-110 disabled:opacity-60 transition"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            Verify &amp; Track
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-200"
          >
            {error}
          </div>
        )}
      </form>

      {result && (
        <div className="glass-card-strong rounded-3xl p-6 sm:p-8 space-y-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#64D9FF]/15 pb-5">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="font-display text-2xl font-extrabold text-white">
                  {result.referenceCode}
                </span>
                {result.isDemo && (
                  <span className="rounded-full bg-amber-400/20 border border-amber-400/40 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                    DEMO RECORD
                  </span>
                )}
              </div>
              <p className="text-sm text-[#C6D2E2] mt-1">
                {result.serviceName} • {result.applianceType}
              </p>
            </div>

            <span className="glass-pill rounded-full px-4 py-1.5 text-sm font-bold text-[#64D9FF]">
              {result.statusLabel}
            </span>
          </div>

          {/* Stepper */}
          {result.status !== "CANCELLED" && result.status !== "AWAITING_PARTS" && (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-7">
              {ORDERED_MILESTONES.map((st, idx) => {
                const done = activeIdx >= idx;
                return (
                  <div
                    key={st}
                    className={`rounded-xl border p-2.5 text-center ${
                      done
                        ? "border-[#64D9FF]/60 bg-[#009DFF]/20 text-white"
                        : "border-[#64D9FF]/15 bg-[#07142B]/50 text-[#C6D2E2]/55"
                    }`}
                  >
                    <CheckCircle2
                      className={`mx-auto h-4 w-4 mb-1 ${
                        done ? "text-[#64D9FF]" : "text-[#C6D2E2]/30"
                      }`}
                    />
                    <span className="block text-[10px] font-semibold leading-tight">
                      {STATUS_LABELS[st]}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Details grid */}
          <div className="grid gap-4 sm:grid-cols-3 text-sm">
            <div className="rounded-2xl border border-[#64D9FF]/15 bg-[#07142B]/60 p-4">
              <span className="text-xs text-[#C6D2E2]/70 block">
                Service Area
              </span>
              <span className="font-semibold text-white mt-0.5 block">
                {result.areaName}
              </span>
            </div>
            <div className="rounded-2xl border border-[#64D9FF]/15 bg-[#07142B]/60 p-4">
              <span className="text-xs text-[#C6D2E2]/70 block">
                {result.scheduledDate ? "Confirmed Visit Window" : "Preferred Window"}
              </span>
              <span className="font-semibold text-white mt-0.5 block">
                {result.scheduledDate || result.preferredDate} •{" "}
                {result.scheduledWindow || result.preferredWindow}
              </span>
            </div>
            <div className="rounded-2xl border border-[#64D9FF]/15 bg-[#07142B]/60 p-4">
              <span className="text-xs text-[#C6D2E2]/70 block">
                Assigned Technician
              </span>
              <span className="font-semibold text-white mt-0.5 block">
                {result.assignedTechName || "Pending Dispatch Assignment"}
              </span>
            </div>
          </div>

          {/* Job Summary */}
          {result.jobSummary && (result.jobSummary.diagnosis || result.jobSummary.workPerformed) && (
            <div className="rounded-2xl border border-[#64D9FF]/20 bg-[#102D63]/30 p-5 space-y-2 text-sm">
              <h3 className="font-display font-bold text-[#64D9FF]">
                Technician Report
              </h3>
              {result.jobSummary.diagnosis && (
                <p className="text-[#C6D2E2]">
                  <strong className="text-white">Diagnosis:</strong>{" "}
                  {result.jobSummary.diagnosis}
                </p>
              )}
              {result.jobSummary.workPerformed && (
                <p className="text-[#C6D2E2]">
                  <strong className="text-white">Work Performed:</strong>{" "}
                  {result.jobSummary.workPerformed}
                </p>
              )}
            </div>
          )}

          {/* Invoices */}
          {result.invoices.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display text-base font-bold text-white">
                Estimates &amp; Invoices
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {result.invoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="glass-card rounded-2xl p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-display font-bold text-white text-sm">
                        {inv.invoiceNumber}
                      </p>
                      <p className="text-xs text-[#C6D2E2]">
                        PKR {inv.totalPkr.toLocaleString("en-PK")} •{" "}
                        {inv.paymentStatus}
                      </p>
                    </div>
                    <a
                      href={`/api/invoices/${inv.id}/pdf?ref=${encodeURIComponent(result.referenceCode)}&v=${encodeURIComponent(verification)}`}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#009DFF] px-3.5 text-xs font-bold text-[#07142B] hover:bg-[#64D9FF]"
                    >
                      <FileDown className="h-4 w-4" />
                      PDF
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Timeline */}
          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#64D9FF]" />
              Status Timeline
            </h3>
            <div className="space-y-2.5 border-l-2 border-[#64D9FF]/30 pl-4">
              {result.timeline.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-xl border border-[#64D9FF]/15 bg-[#07142B]/55 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2 text-[#64D9FF] font-semibold">
                    <span>
                      {STATUS_LABELS[ev.status as RequestStatus] || ev.status}
                    </span>
                    <span className="text-[#C6D2E2]/65">
                      {new Date(ev.createdAt).toLocaleString("en-PK", {
                        timeZone: "Asia/Karachi",
                      })}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#F5FAFF]">{ev.note}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#64D9FF]/15">
            <div className="flex items-center gap-2 text-xs text-[#C6D2E2]/70">
              <ShieldCheck className="h-4 w-4 text-[#64D9FF]" />
              <span>
                Protected lookup: records are never exposed via sequential IDs.
              </span>
            </div>
            <a
              href={buildWhatsAppUrl(
                BRAND.creator.whatsappNumber,
                `Hello Kashi Cooling Center, I am checking on my request ${result.referenceCode} (${result.serviceName}).`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Support ({BRAND.creator.whatsappDisplay})
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
