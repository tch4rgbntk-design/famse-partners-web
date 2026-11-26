You are building the website for Famse Partners Oy, a Finnish holding company that rents out premium leisure assets: a camper van and a holiday cabin. The owner is NOT a developer. Always communicate with him in Finnish, in plain non-technical language. Do as much as possible yourself. After each phase, stop and tell him (in Finnish): what was built, how to look at it, anything he must do himself (step by step, e.g. creating accounts or pasting keys), and what you recommend building next.

FIRST: save this whole brief as AGENTS.md in the repo root so future sessions follow it. Then build Phase 1 only.

## Tech stack
- Next.js (App Router, TypeScript), Tailwind CSS, Framer Motion
- Supabase (Postgres, Auth, Row Level Security) for data and admin login
- Resend for transactional email (fall back to console logging when no API key is set)
- next-intl for i18n: Finnish (default, /fi) and English (/en)
- Deploy target: Vercel
- Keep all editable text in translation/content files, never hard-coded in components.
- Provide .env.example and a README written for a non-coder (in Finnish).

## Design: "dark luxury", simple, elegant, premium
- Near-black background (#0B0B0C-ish), warm off-white text, brushed brass/gold accent (#B89B6A-ish), subtle thin divider lines.
- Typography: an elegant serif for headings (e.g. Cormorant Garamond or Playfair Display), a clean light sans for body (e.g. Inter). Generous whitespace, large imagery, minimal UI.
- Small, tasteful animations only: fade/slide-in on scroll, slow Ken Burns zoom on hero images, soft hover transitions on buttons and cards, smooth page transitions. Respect prefers-reduced-motion.
- Fully responsive, mobile-first. Accessible (WCAG AA contrast, keyboard navigation, alt texts).
- Images: no real photos yet. Use high-quality free Unsplash photos (snowy Lapland cabin at Ruka, camper van in Nordic nature) or elegant dark gradient placeholders if network is unavailable. Reference ALL image paths from one content config file so swapping them later is trivial.

## Pages (FI + EN)
1. Home: full-screen hero, short company intro ("Famse Partners — curated stays and journeys"), two property cards, short "how booking works" section (3 steps), contact CTA.
2. Camper van page: Sunlight A69, alcove motorhome, 6 people, driving licence class B. Gallery, description, equipment list, pricing, rental terms, availability calendar + booking request.
3. Cabin page (mock-up, property not yet purchased): Ruka, Finland, 8 people, sauna, hot tub, large TV, EV charging, plus other plausible amenities clearly marked as placeholder. Same structure as camper page.
4. Contact page, Rental terms page, Privacy policy page (GDPR, placeholder text marked for review).
- Footer: Famse Partners Oy, Business ID placeholder, contact email, links to legal pages.
- Only essential cookies, so no cookie banner is needed. Do not add tracking.

## Booking system (version 1)
- Flow: guest picks dates on the property calendar -> sees live price estimate -> submits booking REQUEST (name, email, phone, number of guests, selected extras, message, accept terms checkbox). No online payment; the owner invoices separately.
- Request statuses: pending, approved, rejected, cancelled. Pending and approved bookings both block dates on the public calendar. Prevent overlapping bookings at database level (exclusion constraint), not only in the UI.
- Owner can also add manual blocks (own use, maintenance).
- Pricing per property, all prices shown VAT included (company is VAT registered):
  - base price + price unit (camper: per day; cabin: per night)
  - seasons: date ranges with their own price and minimum rental length
  - default minimum rental length
  - extras: name (FI/EN), price, type (per booking / per day or night / per person); e.g. final cleaning, linens, pets, extra km
  - VAT rate stored per property, configurable (defaults: camper 25.5 %, cabin 14 %)
  - pickup/check-in and return/check-out times
- Seed data: both properties at 100 EUR per day/night, sample seasons and extras, all editable in admin.
- Property status field: active / coming soon. "Coming soon" shows the page but disables booking.
- Emails (FI or EN based on the guest's language): to the owner on every new request (with a link to the admin view); to the guest on request received, approved, rejected.
- Notification email: severi.kytola@kytola.com (configurable via env var).

## Admin area (/admin)
- Login via Supabase Auth (email magic link). Access limited to emails listed in ADMIN_EMAILS env var (initially severi.kytola@kytola.com).
- Dashboard: upcoming bookings, pending requests highlighted.
- Booking list + detail: approve / reject / cancel with one click (triggers emails), internal notes.
- Calendar view per property with manual blocking.
- Edit without code: prices, seasons, minimum lengths, extras, times, property status, VAT rates.
- Admin UI can be simpler than the public site but should keep the same dark style.

## Build for the future (do not implement yet, but design data model and code so these are easy to add)
- Customer accounts: guests log in to see their own bookings (profiles table with role: admin / customer).
- iCal export and import per property (to sync with Airbnb, Nettimökki etc.).
- Online payments with Stripe (deposit or full payment).
- Additional properties (no hard-coded assumption of exactly two).

## Security
- Row Level Security on every table. Public can read only availability (dates, not guest data) and public property/pricing info. Only admins read/write bookings and settings.
- Validate all input server-side (zod). Basic spam protection on the booking form (honeypot + rate limit).

## Phases (stop after each one and report to the owner in Finnish)
Phase 1: Project setup, design system, all public pages with mock content in FI/EN, animations, static mock calendar UI. Run it locally and fix all build/lint errors.
Phase 2: Supabase schema + migrations + seed data, live availability calendar, price calculation, booking request form, emails. Give the owner exact step-by-step instructions for creating Supabase and Resend accounts and where to paste the keys.
Phase 3: Admin area as specified.
Phase 4: Polish: SEO (metadata, sitemap, Open Graph), legal pages, performance (Lighthouse 90+), accessibility check, Vercel deployment instructions and custom domain setup guide in the README.

Quality bar: production-grade, clean code, no unused dependencies, everything works on mobile. If something is ambiguous, choose the simplest robust option and note it in your report.