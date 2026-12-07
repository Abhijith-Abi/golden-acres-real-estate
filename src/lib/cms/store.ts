import { brand } from "@/config/brand";
import { contact } from "@/config/contact";
import { social } from "@/config/social";
import { imagery } from "@/data/imagery";
import "server-only";
import { cache } from "react";
import { properties } from "@/data/properties";
import { projects } from "@/data/projects";
import { services } from "@/data/services";
import { locations } from "@/data/locations";
import { propertyTypePages } from "@/data/property-types";
import { generalFaqs } from "@/data/faqs";
import { testimonials } from "@/data/testimonials";
import { instagramPosts } from "@/data/instagram";
import { navigation } from "@/data/navigation";
import { configured, db } from "./firebase";
import { pagePaths, type Content, type Section } from "./models";

// One versioned document per editorial section. An absent document inherits
// the original catalogue. A saved empty list intentionally stays empty.
const defaults: Content = {
  pages: pagePaths.map((path) => ({ path })),
  settings: [
    { brand: { ...brand, focus: [...brand.focus] }, contact, social, imagery },
  ],
  properties,
  projects,
  services,
  locations,
  propertyTypePages,
  generalFaqs,
  testimonials,
  instagramPosts,
  navigation,
};
export const catalogue = cache(async () => {
  const content = { ...defaults };
  const revisions: Partial<Record<Section, string>> = {};
  if (configured) {
    try {
      const snapshot = await db().collection("siteContent").get();
      for (const doc of snapshot.docs) {
        if (!Object.hasOwn(defaults, doc.id)) continue;
        const section = doc.id as Section;
        const items = doc.get("items");
        if (Array.isArray(items)) {
          Object.assign(content, { [section]: items });
          revisions[section] = doc.get("revision");
        }
      }
    } catch (err) {
      console.error(
        "Failed to load siteContent from Firestore, falling back to defaults:",
        err,
      );
    }
  }
  return { content, revisions };
});
export async function getContent() {
  return (await catalogue()).content;
}

export async function getSettings() {
  const { settings, locations } = await getContent();
  const data = settings[0];
  return {
    ...data,
    brand: { ...data.brand, serviceAreas: locations.map((l) => l.name) },
  };
}

// Initialize a fresh project from the original website, keeping existing edits.
export async function initializeCatalogue() {
  await db().runTransaction(async (tx) => {
    const refs = (Object.keys(defaults) as Section[]).map((key) =>
      db().collection("siteContent").doc(key),
    );
    const docs = await tx.getAll(...refs);
    for (const doc of docs) {
      if (!doc.exists)
        tx.create(doc.ref, {
          items: defaults[doc.id as Section],
          revision: "",
        });
    }
  });
}
