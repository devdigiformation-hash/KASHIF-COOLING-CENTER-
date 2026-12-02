"use client";

import { buildWhatsAppUrl } from "@/lib/config";

export function FloatingWhatsApp({
  whatsappNumber,
}: {
  whatsappNumber: string;
}) {
  const url = buildWhatsAppUrl(whatsappNumber);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp with Kashif Cooling Center (03170062959)"
      title="Chat on WhatsApp: 03170062959"
      className="group fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full bg-[#25D366] p-3.5 text-white shadow-[0_10px_32px_rgba(37,211,102,0.5)] ring-2 ring-white/30 transition-all hover:scale-105 hover:bg-[#22c55e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#64D9FF] sm:bottom-6 sm:right-6 sm:px-4 sm:py-3"
    >
      {/* Authentic WhatsApp handset-in-speech-bubble SVG */}
      <svg
        viewBox="0 0 32 32"
        className="h-6 w-6 fill-current shrink-0"
        aria-hidden="true"
      >
        <path d="M16.01 3.2c-7.07 0-12.8 5.73-12.8 12.8 0 2.25.59 4.46 1.71 6.4L3.1 28.8l6.58-1.72a12.76 12.76 0 0 0 6.33 1.67h.01c7.06 0 12.8-5.73 12.8-12.8 0-3.42-1.33-6.63-3.75-9.05A12.71 12.71 0 0 0 16.01 3.2zm7.47 18.2c-.31.88-1.83 1.68-2.52 1.78-.64.1-1.45.14-2.34-.15-.54-.17-1.24-.4-2.13-.79-3.75-1.62-6.2-5.41-6.39-5.66-.19-.25-1.53-2.04-1.53-3.89s.97-2.76 1.31-3.14c.34-.38.75-.47 1-.47.25 0 .5 0 .72.01.23.01.54-.09.85.65.31.75 1.07 2.61 1.16 2.8.09.19.16.41.03.66-.13.25-.19.41-.38.63-.19.22-.4.49-.57.66-.19.19-.39.4-.17.78.22.38.98 1.62 2.11 2.62 1.45 1.29 2.67 1.69 3.05 1.88.38.19.6.16.82-.1.22-.25.95-1.1 1.2-1.48.25-.38.5-.31.85-.19.35.13 2.21 1.04 2.59 1.23.38.19.63.28.72.44.09.16.09.92-.22 1.8z" />
      </svg>
      <span className="hidden text-xs font-bold tracking-wide sm:inline">
        WhatsApp
      </span>
    </a>
  );
}
