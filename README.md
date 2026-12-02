# Kashif Cooling Center — Scroll-Driven Website & Operations Platform

**Brand:** KASHIF COOLING CENTER — *Stay Cool • Live Better*  
**Creator attribution:** Made by [DigiFormation](https://www.digiformation.co.uk)  
**Link hub:** https://www.digiformation.co.uk/linktree

---

## Implemented Architecture

- **Framework:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Scroll Storytelling:** GSAP + ScrollTrigger bidirectional frame-scrubbing canvas (`src/components/ScrollFrameSequence.tsx`) with native `<video>` and `.webp` poster fallbacks for `prefers-reduced-motion` and slow connections.
- **Database:** Prisma ORM with SQLite (`prisma/dev.db`) for zero-config local execution, structured for 1-line switch to PostgreSQL for Vercel / Neon / Supabase deployment.
- **Public Routes:** `/`, `/services`, `/services/[slug]` (all 7 categories), `/book-service`, `/track-request`, `/about`, `/faq`, `/contact`, `/privacy`, `/terms`, `/sitemap.xml`, `/robots.txt`
- **Operations Admin (`/admin`):** Role-based auth (`OWNER`, `MANAGER`, `TECHNICIAN`), dispatch & conflict-checked scheduling, job diagnosis reports, itemized PKR invoices + `pdfkit` PDF generation, parts stock control, CSV/XLSX/PDF exports, editable site settings, and immutable audit log.

---

## Asset Provenance & Rights Notes

- `public/media/kashif-logo.jpg`: User-supplied reference emblem (`WhatsApp Image 2026-12-02 at 17.15.23.jpeg`).
- `public/media/sequences/scene-1|2|3/` & `kashif-video-01|02|03.mp4` & `kashif-*-poster.webp`: Extracted and compiled directly from the 3 user-supplied `1080p-ezgif-split.zip` sequence archives in `C:\Users\LENOVO\Downloads\AC KASHI COOLING`.
- `public/media/services/ac-service.webp`, `ac-repair.webp`, `ac-installation.webp`, `fridge-repair.webp`, `home-appliances.webp`: Extracted stills from the user-supplied Kashif Cooling Center scene frames.
- `public/media/services/freezer-repair.webp`, `oven-repair.webp`: Generated custom photorealistic workshop visuals matching the Kashif Cooling Center palette (zero arbitrary third-party Google Images republished).

---

## Local Setup & Commands

```bash
# 1. Copy env template if needed (already configured in .env for local dev)
cp .env.example .env

# 2. Install dependencies
npm install

# 3. Generate Prisma client, push schema, and seed initial services/FAQs/DEMO data
npx prisma generate
npx prisma db push
npm run db:seed

# 4. Run development server
npm run dev

# 5. Typecheck, lint, and production build
npm run typecheck
npm run lint
npm run build
npm run start
```

---

## Showcase & Pre-Launch Checklist

1. **WhatsApp Routing:** Currently configured to DigiFormation (`0321 5099156` / `923215099156`). **Verify intended number with owner before public launch.**
2. **Sample Address:** Currently displays `Bedian Road, Lahore, Pakistan` clearly labelled `Sample address — not a verified business location`. Update inside `/admin` -> Content Settings.
3. **Contact Email:** `CONTACT_EMAIL` is blank by default so no invented address is shown; set it in `.env` or Admin Settings when supplied.
4. **Admin Credentials:** Change `ADMIN_SEED_OWNER_PASSWORD` and `ADMIN_SESSION_SECRET` before production deployment.
5. **Vercel Deployment:** Switch `datasource db` `provider` in `prisma/schema.prisma` to `"postgresql"`, point `DATABASE_URL` to Vercel Postgres / Neon, and run `npx prisma db push && npm run db:seed`.
