import { BRAND } from "./config";
import { prisma } from "./prisma";

export interface SiteConfig {
  heroTitle: string;
  heroSubtitle: string;
  slogan: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  contactEmail: string;
  sampleAddress: string;
  sampleAddressNotice: string;
  operatingHours: string;
  noticeBanner: string;
}

const DEFAULT_CONFIG: SiteConfig = {
  heroTitle: "Precision Cooling & Appliance Care",
  heroSubtitle:
    "AC servicing, diagnostics, installation, refrigerator, deep freezer, oven, and household appliance service — tracked from request to transparent handover.",
  slogan: BRAND.slogan,
  whatsappNumber: BRAND.creator.whatsappNumber,
  whatsappDisplay: BRAND.creator.whatsappDisplay,
  contactEmail: BRAND.creator.contactEmail,
  sampleAddress: BRAND.creator.sampleAddress,
  sampleAddressNotice: BRAND.creator.sampleAddressNotice,
  operatingHours: "Mon – Sat: 09:00 AM – 08:30 PM (PKT)",
  noticeBanner:
    "Showcase build by DigiFormation — verify final business address, pricing & WhatsApp routing in Admin before public launch.",
};

export async function getSiteConfig(): Promise<SiteConfig> {
  try {
    const rows = await prisma.siteSetting.findMany();
    const map = new Map(rows.map((r) => [r.key, r.value]));
    return {
      heroTitle: map.get("heroTitle") || DEFAULT_CONFIG.heroTitle,
      heroSubtitle: map.get("heroSubtitle") || DEFAULT_CONFIG.heroSubtitle,
      slogan: map.get("slogan") || DEFAULT_CONFIG.slogan,
      whatsappNumber: map.get("whatsappNumber") || DEFAULT_CONFIG.whatsappNumber,
      whatsappDisplay:
        map.get("whatsappDisplay") || DEFAULT_CONFIG.whatsappDisplay,
      contactEmail:
        map.get("contactEmail") ?? DEFAULT_CONFIG.contactEmail,
      sampleAddress: map.get("sampleAddress") || DEFAULT_CONFIG.sampleAddress,
      sampleAddressNotice:
        map.get("sampleAddressNotice") || DEFAULT_CONFIG.sampleAddressNotice,
      operatingHours: map.get("operatingHours") || DEFAULT_CONFIG.operatingHours,
      noticeBanner: map.get("noticeBanner") || DEFAULT_CONFIG.noticeBanner,
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}
