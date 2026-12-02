"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { BRAND } from "@/lib/config";
import { BrandMark } from "./BrandMark";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/track-request", label: "Track Request" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#64D9FF]/15 bg-[#07142B]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-[#64D9FF] rounded-lg"
        >
          <BrandMark className="h-10 w-10 shrink-0" />
          <div className="leading-tight">
            <span className="block font-display text-sm font-bold tracking-wider text-white sm:text-base">
              {BRAND.name}
            </span>
            <span className="block text-[11px] font-medium tracking-wide text-[#64D9FF]">
              {BRAND.slogan}
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors min-h-[40px] flex items-center ${
                  active
                    ? "bg-[#102D63]/80 text-[#64D9FF] border border-[#64D9FF]/30"
                    : "text-[#C6D2E2] hover:bg-[#102D63]/40 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C6D2E2]/20 bg-[#102D63]/40 px-3 py-2 text-xs font-semibold text-[#C6D2E2] hover:border-[#64D9FF]/45 hover:text-white transition"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#64D9FF]" />
            Admin
          </Link>
          <Link
            href="/book-service"
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#009DFF] to-[#64D9FF] px-4 py-2.5 text-sm font-bold text-[#07142B] shadow-[0_0_24px_rgba(0,157,255,0.4)] hover:brightness-110 transition min-h-[44px]"
          >
            Book a Service
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#64D9FF]/25 bg-[#102D63]/50 text-white lg:hidden"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#64D9FF]/15 bg-[#07142B]/95 px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1.5" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3.5 py-2 text-sm font-medium text-[#F5FAFF] hover:bg-[#102D63]/60"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2 pt-2 border-t border-[#64D9FF]/15">
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#64D9FF]/25 bg-[#102D63]/50 px-3 text-sm font-semibold text-[#C6D2E2]"
              >
                <ShieldCheck className="h-4 w-4 text-[#64D9FF]" />
                Admin
              </Link>
              <Link
                href="/book-service"
                onClick={() => setOpen(false)}
                className="flex min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-r from-[#009DFF] to-[#64D9FF] px-3 text-sm font-bold text-[#07142B]"
              >
                Book Service
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
