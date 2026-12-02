import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { BRAND } from "@/lib/config";
import { getSiteConfig } from "@/lib/settings";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: {
    default: `${BRAND.name} — ${BRAND.slogan}`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "Kashif Cooling Center — Split AC service, AC repair & installation, refrigerator, deep freezer, oven, and home appliance service in Pakistan. Platform made by DigiFormation.",
  openGraph: {
    title: `${BRAND.name} — ${BRAND.slogan}`,
    description:
      "Cinematic scroll-driven service showcase and online booking & tracking platform for AC and home appliance care.",
    images: ["/media/kashif-storefront-poster.webp"],
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteConfig = await getSiteConfig();

  return (
    <html lang="en" className={`${jakarta.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-screen flex flex-col font-sans antialiased selection:bg-[#009DFF]/30 selection:text-white">
        <Navbar
          whatsappNumber={siteConfig.whatsappNumber}
          whatsappDisplay={siteConfig.whatsappDisplay}
        />
        <main className="flex-1">{children}</main>
        <Footer siteConfig={siteConfig} />
        <FloatingWhatsApp whatsappNumber={siteConfig.whatsappNumber} />
      </body>
    </html>
  );
}
