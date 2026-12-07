import { z } from "zod";

const text = z.string().trim().min(1).max(5000);
const slug = z
  .string()
  .max(140)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase words separated by hyphens",
  );
const lines = z.array(text).max(100);
const image = z
  .string()
  .max(2000)
  .regex(
    /^(?:\/(?!\/)[\w./%-]+|https:\/\/(?:images\.unsplash\.com|firebasestorage\.googleapis\.com)\/[^\s]+)$/,
    "Use a local image path, Unsplash URL or Firebase Storage download URL",
  );
const category = z.enum([
  "house-villa",
  "apartment",
  "land-plot",
  "commercial",
]);
const faq = z.object({ question: text, answer: text });
const price = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
const count = z.number().int().nonnegative().nullable();
const short = z.string().trim().max(500);
const phone = z.object({
  display: short,
  tel: z.string().regex(/^(?:\+?[0-9]{7,15})?$/),
  verified: z.boolean(),
});
const settings = z.object({
  brand: z.object({
    name: text,
    legalName: text,
    shortDescription: text,
    tagline: text,
    description: text,
    focus: lines,
    instagramHandle: text,
  }),
  contact: z.object({
    phone,
    phoneAlt: phone,
    whatsapp: z.object({
      number: z.string().regex(/^[0-9]{7,15}$/),
      verified: z.boolean(),
    }),
    email: z.object({
      address: z.union([z.literal(""), z.email()]),
      verified: z.boolean(),
    }),
    address: z.object({
      line1: short,
      line2: short,
      city: text,
      state: text,
      postalCode: short,
      mapsEmbedUrl: z
        .string()
        .regex(/^(?:https:\/\/www\.google\.com\/maps\/embed(?:\?|\/).*|)$/),
    }),
    businessHours: short,
  }),
  social: z.object({
    instagram: z.url({ protocol: /^https$/ }),
    twitter: text,
  }),
  imagery: z.object({
    hero: image,
    heroAlt: text,
    introMain: image,
    introMainAlt: text,
    introSecondary: image,
    introSecondaryAlt: text,
    ctaBackground: image,
    ctaBackgroundAlt: text,
    aboutMain: image,
    aboutMainAlt: text,
    aboutSecondary: image,
    aboutSecondaryAlt: text,
    aboutTertiary: image,
    aboutTertiaryAlt: text,
    servicesMain: image,
    servicesMainAlt: text,
    contactMain: image,
    contactMainAlt: text,
  }),
});
export const pagePaths = [
  "/",
  "/about",
  "/services",
  "/projects",
  "/properties",
  "/locations",
  "/faq",
  "/contact",
] as const;
export const models = {
  pages: z.object({
    path: z.enum(pagePaths),
    heading: text.optional(),
    introduction: text.optional(),
  }),
  settings,
  properties: z.object({
    title: text,
    slug,
    summary: text,
    category,
    status: z.enum(["available", "sold", "rented", "coming-soon"]),
    location: text,
    city: text,
    price: price.nullable(),
    area: z.object({
      value: z.number().positive(),
      unit: z.enum(["sq.ft", "cents", "acres"]),
    }),
    bedrooms: count,
    bathrooms: count,
    description: lines.min(1),
    images: z.array(image).min(1).max(60),
    amenities: lines,
    specifications: z.array(z.object({ label: text, value: text })).max(100),
    availableOptions: z
      .array(
        z.object({
          title: text,
          plot: text,
          builtUp: text,
          slug,
        }),
      )
      .max(50)
      .optional(),
    floorPlan: image.optional(),
    mapEmbedUrl: z
      .string()
      .max(2000)
      .regex(/^https:\/\/www\.google\.com\/maps\/embed(?:\?|\/)/)
      .optional(),
    featured: z.boolean(),
    sample: z.boolean(),
  }),
  projects: z.object({
    title: text,
    slug,
    description: lines.min(1),
    location: text,
    image,
    category: text,
    featured: z.boolean(),
    sample: z.boolean(),
  }),
  services: z.object({
    title: text,
    slug,
    shortTitle: text,
    highlights: lines.optional(),
    description: text,
    icon: text,
    image,
  }),
  locations: z.object({
    name: text,
    slug,
    heading: text,
    lede: text,
    seoTitle: text,
    seoDescription: text,
    intro: lines,
    highlights: lines,
    propertyTypes: z.array(slug),
    faqs: z.array(faq),
  }),
  propertyTypePages: z.object({
    navLabel: text,
    slug,
    category,
    heading: text,
    lede: text,
    seoTitle: text,
    seoDescription: text,
    keywords: lines,
    intro: lines,
    checklistTitle: text,
    checklist: lines,
    faqs: z.array(faq),
  }),
  generalFaqs: faq,
  testimonials: z.object({
    name: text,
    role: text,
    quote: text,
    verified: z.boolean(),
  }),
  instagramPosts: z.object({
    alt: text,
    image,
    href: z.url({ protocol: /^https$/ }).optional(),
  }),
  navigation: z.object({
    label: text,
    href: z.string().regex(/^\/(?!\/)[a-z0-9/#-]*$/),
  }),
};
export type Section = keyof typeof models;
export type Content = { [K in Section]: z.infer<(typeof models)[K]>[] };
export const labels: Record<Section, string> = {
  pages: "Website pages",
  settings: "Site settings",
  properties: "Properties",
  projects: "Projects",
  services: "Services",
  locations: "Locations",
  propertyTypePages: "Property guides",
  generalFaqs: "FAQs",
  testimonials: "Testimonials",
  instagramPosts: "Instagram",
  navigation: "Navigation",
};
