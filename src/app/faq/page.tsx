import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FaqAccordion } from "@/components/FaqAccordion";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers about booking, slot confirmation, PKR estimates, tracking references, and warranty policies at Kashif Cooling Center.",
};

export default async function FaqPage() {
  const faqs = await prisma.faqItem.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    select: { id: true, question: true, answer: true, category: true },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-3">
        <span className="glass-pill inline-block rounded-full px-3.5 py-1 text-xs font-semibold text-[#64D9FF]">
          Help Center
        </span>
        <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
          Frequently Asked Questions
        </h1>
        <p className="text-sm sm:text-base text-[#C6D2E2]">
          Booking workflows, quote policies, warranty terms (subject to admin
          confirmation), and showcase details.
        </p>
      </div>

      <FaqAccordion items={faqs} />

      <div className="glass-card rounded-3xl p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            Still have a specific appliance question?
          </h2>
          <p className="text-sm text-[#C6D2E2]">
            Submit an online quote request or message us directly via WhatsApp.
          </p>
        </div>
        <Link
          href="/book-service"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#009DFF] px-5 py-2.5 text-sm font-bold text-[#07142B]"
        >
          Request Quote
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
