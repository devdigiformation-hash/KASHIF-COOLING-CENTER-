export const BRAND = {
  name: "KASHIF COOLING CENTER",
  shortName: "Kashif Cooling",
  slogan: "Stay Cool • Live Better",
  palette: {
    midnightNavy: "#07142B",
    deepBlue: "#102D63",
    electricBlue: "#009DFF",
    iceCyan: "#64D9FF",
    silver: "#C6D2E2",
    nearWhite: "#F5FAFF",
    charcoal: "#101827",
  },
  creator: {
    name: "DigiFormation",
    website: "https://www.digiformation.co.uk",
    linktree: "https://www.digiformation.co.uk/linktree",
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "923215099156",
    whatsappDisplay: process.env.NEXT_PUBLIC_WHATSAPP_DISPLAY || "0321 5099156",
    prefilledWhatsappText:
      "Assalam-o-Alaikum, I would like to enquire about a service on the Kashif Cooling Center website made by DigiFormation.",
    sampleAddress: "Bedian Road, Lahore, Pakistan",
    sampleAddressNotice: "Sample address — not a verified business location",
    contactEmail: process.env.CONTACT_EMAIL?.trim() || "",
  },
  timeZone: "Asia/Karachi",
  currency: "PKR",
} as const;

export const REQUEST_STATUSES = [
  "NEW",
  "CONTACTING",
  "ESTIMATE_PENDING",
  "SCHEDULED",
  "TECHNICIAN_ASSIGNED",
  "IN_PROGRESS",
  "AWAITING_PARTS",
  "COMPLETED",
  "CANCELLED",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const STATUS_LABELS: Record<RequestStatus, string> = {
  NEW: "New",
  CONTACTING: "Contacting",
  ESTIMATE_PENDING: "Estimate Pending",
  SCHEDULED: "Scheduled",
  TECHNICIAN_ASSIGNED: "Technician Assigned",
  IN_PROGRESS: "In Progress",
  AWAITING_PARTS: "Awaiting Parts",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const TIME_WINDOWS = [
  "Morning (09:00 AM – 12:00 PM)",
  "Afternoon (12:00 PM – 03:00 PM)",
  "Late Afternoon (03:00 PM – 06:00 PM)",
  "Evening (06:00 PM – 08:30 PM)",
] as const;

export const MEDIA_ASSETS = {
  logoPhoto: "/media/kashif-logo.jpg",
  scene1: {
    poster: "/media/kashif-storefront-poster.webp",
    video: "/media/kashif-video-01.mp4",
    sequenceDir: "/media/sequences/scene-1",
    frameCount: 100,
    alt: "Kashif Cooling Center glass storefront exterior with signboard and outdoor condenser units",
  },
  scene2: {
    poster: "/media/kashif-ac-fridge-poster.webp",
    video: "/media/kashif-video-02.mp4",
    sequenceDir: "/media/sequences/scene-2",
    frameCount: 100,
    alt: "Kashif Cooling Center technicians in branded navy polos servicing a split AC and stainless steel refrigerator",
  },
  scene3: {
    poster: "/media/kashif-billing-poster.webp",
    video: "/media/kashif-video-03.mp4",
    sequenceDir: "/media/sequences/scene-3",
    frameCount: 100,
    alt: "Kashif Cooling Center technician presenting service invoice and shaking hands with customer",
  },
} as const;

export function buildWhatsAppUrl(
  number: string = BRAND.creator.whatsappNumber,
  message: string = BRAND.creator.prefilledWhatsappText
): string {
  const digits = number.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
