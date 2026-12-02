import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const routes = [
    "",
    "/services",
    "/services/ac-service",
    "/services/ac-repair",
    "/services/ac-installation",
    "/services/fridge-repair",
    "/services/freezer-repair",
    "/services/oven-repair",
    "/services/home-appliances",
    "/book-service",
    "/about",
    "/faq",
    "/contact",
    "/privacy",
    "/terms",
  ];

  return routes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.8,
  }));
}
