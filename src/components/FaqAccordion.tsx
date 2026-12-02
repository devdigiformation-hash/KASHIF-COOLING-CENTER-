"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export function FaqAccordion({ items }: { items: FaqEntry[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            className="glass-card rounded-2xl overflow-hidden transition-colors"
          >
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left min-h-[52px]"
            >
              <div>
                <span className="mb-1 inline-block rounded-full bg-[#009DFF]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#64D9FF]">
                  {item.category}
                </span>
                <h3 className="font-display text-base font-semibold text-white">
                  {item.question}
                </h3>
              </div>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[#64D9FF] transition-transform duration-300 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-[#64D9FF]/15 px-5 py-4 text-sm leading-relaxed text-[#C6D2E2]">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
