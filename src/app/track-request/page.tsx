import type { Metadata } from "next";
import { TrackRequestClient } from "@/components/TrackRequestClient";

export const metadata: Metadata = {
  title: "Track Service Request",
  description:
    "Check the real-time status, assigned technician, and downloadable PKR invoice for your Kashif Cooling Center service request.",
  robots: { index: false, follow: false },
};

export default async function TrackRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string; pin?: string }>;
}) {
  const sp = await searchParams;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-3">
        <span className="glass-pill inline-block rounded-full px-3.5 py-1 text-xs font-semibold text-[#64D9FF]">
          Secure Customer Lookup
        </span>
        <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
          Track Your Service Request
        </h1>
        <p className="text-sm sm:text-base text-[#C6D2E2]">
          Enter your unique <code className="text-white">KCC-...</code>{" "}
          reference code together with your 6-digit PIN or registered mobile
          number.
        </p>
      </div>

      <TrackRequestClient initialRef={sp.ref} initialPin={sp.pin} />
    </div>
  );
}
