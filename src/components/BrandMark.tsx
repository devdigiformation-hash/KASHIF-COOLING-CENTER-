import React from "react";

interface BrandMarkProps {
  className?: string;
}

/**
 * Original editable SVG emblem inspired by the Kashif Cooling Center split-AC + snowflake motif.
 */
export function BrandMark({ className = "h-10 w-10" }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="kccRing" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#64D9FF" />
          <stop offset="50%" stopColor="#009DFF" />
          <stop offset="100%" stopColor="#C6D2E2" />
        </linearGradient>
        <linearGradient id="kccAc" x1="12" y1="18" x2="42" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5FAFF" />
          <stop offset="100%" stopColor="#C6D2E2" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill="#07142B" stroke="url(#kccRing)" strokeWidth="2.5" />
      {/* Split AC silhouette */}
      <rect x="12" y="19" width="28" height="12" rx="3" fill="url(#kccAc)" />
      <rect x="15" y="27" width="22" height="2.2" rx="1" fill="#07142B" />
      <path d="M16 33.5C15.5 37 14 39.5 12.5 41.5" stroke="#64D9FF" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M22 33.5C21.5 37.5 20 40.5 18.5 43" stroke="#009DFF" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M28 33.5C27.5 37.5 26 40.5 24.5 43" stroke="#64D9FF" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M34 33.5C33.5 37 32 39.5 30.5 41.5" stroke="#009DFF" strokeWidth="1.8" strokeLinecap="round" />
      {/* Snowflake */}
      <g stroke="#64D9FF" strokeWidth="2" strokeLinecap="round">
        <line x1="47" y1="15" x2="47" y2="33" />
        <line x1="39.2" y1="19.5" x2="54.8" y2="28.5" />
        <line x1="54.8" y1="19.5" x2="39.2" y2="28.5" />
      </g>
      {/* Horizon frost curve */}
      <path
        d="M11 49C22 44 42 44 53 49"
        stroke="url(#kccRing)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
