import Link from "next/link";
import { ArrowLeft, Snowflake } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 text-center space-y-5">
      <div className="glass-pill rounded-full p-4 text-[#64D9FF]">
        <Snowflake className="h-8 w-8" />
      </div>
      <h1 className="font-display text-4xl font-extrabold text-white">
        404 — Page Not Found
      </h1>
      <p className="text-sm text-[#C6D2E2]">
        The requested route does not exist. Explore our cooling services or
        track an active booking request.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#009DFF] px-5 text-sm font-bold text-[#07142B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          href="/services"
          className="inline-flex min-h-[44px] items-center rounded-xl glass-card px-5 text-sm font-semibold text-white"
        >
          View Services
        </Link>
      </div>
    </div>
  );
}
