# Golden Acres Real Estates — Premium Website

Production-quality website for **Golden Acres Real Estates**, a real estate
consultant in Trivandrum, Kerala (brand source:
[instagram.com/golden_acres_realestates](https://www.instagram.com/golden_acres_realestates/)).

Design direction: warm ivory + charcoal + champagne gold, editorial serif
(Fraunces) with Manrope body type, Lenis smooth scroll, GSAP/ScrollTrigger hero
& parallax, Framer Motion micro-interactions.

---

## 1. Quick start

```bash
npm install
npm run dev      # development  → http://localhost:3000
npm run build    # production build
npm run start    # production server
npm run lint     # eslint (react-compiler rules included)
```

## 2. Implemented pages

| Route | Purpose |
|---|---|
| `/` | Hero, introduction, featured properties, why-us, services, projects, testimonials, Instagram, enquiry CTA |
| `/about` | Brand story, mission/vision, values, team section |
| `/properties` | Discovery: search, category/location/status filters, sort, grid/list layouts, empty state, loading skeleton |
| `/properties/[slug]` | Gallery, price bar, description, specs, amenities, enquiry form + WhatsApp, similar properties |
| `/services` | Six service chapters + 4-step process |
| `/projects` | Editorial project showcase |
| `/contact` | Contact channels, form, areas served, map slot |
| `/api/enquiries` | Server-side lead delivery (webhook) |
| `sitemap.xml`, `robots.txt` | SEO |

## 3. Dependencies

Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4,
shadcn/ui (radix style), Lucide, **Framer Motion**, **GSAP + ScrollTrigger**,
**Lenis**, **React Hook Form + Zod + @hookform/resolvers**, **Sonner**,
**Swiper** (property gallery), next-themes (Sonner theming only).

## 4. Folder structure

```
src/
  app/                     routes, template.tsx (page transitions), sitemap, robots
    api/enquiries/route.ts lead delivery
  components/
    layout/                Navbar, MobileMenu, Footer, Logo, PageHero, FloatingWhatsApp
    sections/              Hero, Introduction, FeaturedProperties, WhyChooseUs, ServicesSection,
                           FeaturedProjects, Testimonials, InstagramShowcase, EnquiryCTA
    property/              PropertyCard, PropertiesExplorer, PropertyGallery
    forms/                 EnquiryForm, ContactForm
    providers/             SmoothScrollProvider (Lenis ⇄ GSAP ticker)
    ui/                    shadcn + motion-primitives (Reveal/LineReveal/ImageReveal), buttons, icons
  config/                  brand.ts, contact.ts, social.ts   ← business facts live here
  data/                    properties, services, projects, instagram, testimonials, imagery, navigation
  lib/                     utils, whatsapp, animations/variants, forms/submit, validations
  types/                   domain types
```

## 5. Firebase administration

Set the server-only `STAFF_ACCESS_KEY` in your deployment environment (32–128 URL-safe characters). Generate one with `node -p "require('node:crypto').randomBytes(24).toString('base64url')"`. Open `/staff/<STAFF_ACCESS_KEY>` to manage page headings and introductions, properties, prices, photos, projects, services, locations, buying guides, FAQs, Instagram posts, testimonials, navigation and business details. The first authorized sign-in copies the original catalogue into missing Firestore sections. Subsequent sign-ins preserve all changes, including deliberately empty sections. An unconfigured checkout displays the bundled catalogue.

### Connect a live project

1. Use a Firebase project with email/password Authentication enabled and a default Firestore database in Native mode. For file uploads, provision a Firebase Storage bucket. Image URLs and existing local images work without a bucket.
2. Set server environment variables in your deployment and in the ignored local `.env.local` file. Set `FIREBASE_PROJECT_ID` to the project ID, `FIREBASE_WEB_API_KEY` to the Firebase web app API key, and `FIREBASE_STORAGE_BUCKET` to the actual bucket name. Use Application Default Credentials with Firebase Auth, Firestore and Storage access, or set `FIREBASE_SERVICE_ACCOUNT_JSON` to the service account JSON in your secret manager. Keep the service credentials server-side. Set `NEXT_PUBLIC_SITE_URL` to the canonical public origin.
3. Apply the rules to the selected project using `firebase deploy --only firestore:rules,storage --project PROJECT_ID`. Omit Storage when using image links only. The app verifies the admin claim on the server. Browser clients have no direct database or bucket access.
4. Run `npm run admin:create -- owner@example.com` with the same project credentials. This creates a new account and generates a private password file in the workspace. Transfer the password to your password manager and remove the file afterwards. Existing accounts are never overwritten.
5. Run the site on a Node.js Next.js server. Admin sessions last one hour. Use **Publish changes** to update the public website. Leaving the URL slug empty creates one from the title. Use whole rupees for verified prices or clear the price for **Price on request**. Public listing metadata, structured data and sitemap membership update on publication. Sample listings remain excluded from search.

### Run against local emulators

Start the Firebase emulators with `firebase emulators:start --project demo-golden-acres --only auth,firestore,storage --import=.firebase-emulator-data --export-on-exit=.firebase-emulator-data`. On the first run omit the import flag. The CLI requires a Java runtime. In a separate terminal set these variables before running `npm run dev` or `npm run admin:create -- admin@goldenacres.test`.

```sh
export FIREBASE_PROJECT_ID=demo-golden-acres FIREBASE_WEB_API_KEY=demo-key
export FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
export FIREBASE_STORAGE_BUCKET=demo-golden-acres.firebasestorage.app FIREBASE_STORAGE_EMULATOR_HOST=127.0.0.1:9199
```

## 6. Enquiries

Both public forms submit to `/api/enquiries`. With Firebase configured, validated enquiries appear in the private **Enquiries** inbox. Set `ENQUIRY_WEBHOOK_URL` and optionally `ENQUIRY_WEBHOOK_TOKEN` to also deliver leads to a CRM. When neither destination is configured, the form offers a prefilled WhatsApp handoff.

## 7. Animation architecture

- **Lenis** drives smooth scroll and feeds `ScrollTrigger.update`; GSAP's
  ticker drives Lenis — one frame loop, no controller conflicts.
- Hero: GSAP timeline (masked line reveal) + ScrollTrigger scrub parallax.
- Scroll reveals/cards/forms: Framer Motion (`Reveal`, `LineReveal`,
  `ImageReveal`, route transition in `app/template.tsx`).
- `prefers-reduced-motion`: Lenis disabled, parallax skipped, reveals render
  in final state (also enforced in CSS).

## 8. Client checklist (assets & info needed)

1. Official logo file (currently a typographic GA lockup).
2. Confirmation of phone/WhatsApp numbers (`contact.ts` → set `verified: true`).
3. Public email address, office address + Google Maps embed URL.
4. Verified property listings: photos, prices, exact specs, addresses.
5. Verified projects with case-study details.
6. Genuine customer testimonials (optional).
7. Brand photography to replace temporary stock (`src/data/imagery.ts`),
   Instagram post images (`src/data/instagram.ts`), team portraits.
8. Optional OG/social share image (`public/og.jpg`) + private policy text link.
