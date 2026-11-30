export const dynamic = "force-dynamic";
import type { Section } from "@/lib/cms/models";
import { catalogue } from "@/lib/cms/store";
import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

/**
 * Update this date whenever page content meaningfully changes. A fixed date
 * is deliberate: stamping `new Date()` on every build tells crawlers every
 * page changed every time, and they learn to ignore the signal.
 */
const CONTENT_UPDATED = new Date("2026-11-30");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const {
    content: { properties, locations, propertyTypePages },
    revisions,
  } = await catalogue();
  const sectionByPath: Record<string, Section> = {
    properties: "properties",
    locations: "locations",
    trivandrum: "propertyTypePages",
    projects: "projects",
    services: "services",
    faq: "generalFaqs",
  };
  const entry = (
    path: string,
    priority: number,
    changeFrequency: "daily" | "weekly" | "monthly",
  ) => ({
    url: absoluteUrl(path),
    lastModified:
      [
        revisions[sectionByPath[path.split("/")[1]]],
        revisions.pages,
        revisions.settings,
      ]
        .filter(Boolean)
        .sort()
        .at(-1) || CONTENT_UPDATED,
    changeFrequency,
    priority,
  });

  return [
    entry("/", 1, "weekly"),
    entry("/properties", 0.9, "daily"),
    // Search-intent landing pages
    ...propertyTypePages.map((t) =>
      entry(`/trivandrum/${t.slug}`, 0.9, "weekly"),
    ),
    entry("/locations", 0.8, "monthly"),
    ...locations.map((l) => entry(`/locations/${l.slug}`, 0.8, "monthly")),
    entry("/services", 0.7, "monthly"),
    entry("/about", 0.6, "monthly"),
    entry("/projects", 0.6, "monthly"),
    entry("/faq", 0.6, "monthly"),
    entry("/contact", 0.7, "monthly"),
    // Sample listings are noindex, so keep them out of the sitemap too.
    ...properties
      .filter((p) => !p.sample)
      .map((p) => entry(`/properties/${p.slug}`, 0.9, "daily")),
  ];
}
