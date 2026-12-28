import { getSettings } from "@/lib/cms/store";
import { getContent } from "@/lib/cms/store";
import { absoluteUrl } from "@/lib/seo";
import { formatPrice } from "@/lib/utils";

/**
 * /llms.txt — a plain-text summary for AI assistants and answer engines
 * (an emerging convention, see llmstxt.org). Kept factual and in sync with
 * the site data files, so it never drifts from what the pages say.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const { brand, contact, social } = await getSettings();
  const { properties, locations, propertyTypePages, services } = await getContent();
  const verifiedListings = properties.filter((p) => !p.sample && p.status === "available");

  const lines = [
    `# ${brand.legalName}`,
    "",
    `> ${brand.description}`,
    "",
    "Golden Acres Real Estates is a real estate consultancy in Trivandrum (also spelled Thiruvananthapuram), Kerala, India. " +
      "It advises buyers, sellers and investors on residential property, land and plots, and commercial property.",
    "",
    "## Key facts",
    `- Business: ${brand.legalName}`,
    "- Location served: Trivandrum (Thiruvananthapuram), Kerala, India — including Kazhakootam (Kazhakkoottam), Vetturoad, Kulathoor, Chanthavila, Parottukonam, Technopark corridor",
    `- Areas: ${locations.map(l => l.name).join(", ")}`,
    `- Focus: ${brand.focus.join(", ")}`,
    `- Phone / WhatsApp: ${contact.phone.display}${contact.phoneAlt.display ? `, ${contact.phoneAlt.display}` : ""}`,
    `- Instagram: ${social.instagram}`,
    "",
    "## Verified Available Properties",
    ...verifiedListings.map(
      (p) =>
        `- [${p.title}](${absoluteUrl(`/properties/${p.slug}`)}): ${p.summary} Price: ${p.price ? formatPrice(p.price) : "Price on request"}. Specifications: ${p.area.value} ${p.area.unit}, ${p.bedrooms ? `${p.bedrooms} BHK` : ""}, location: ${p.location}, ${p.city}.`
    ),
    "",
    "## Main pages",
    `- [Home](${absoluteUrl("/")}): overview of Golden Acres Real Estates`,
    `- [Properties](${absoluteUrl("/properties")}): property listings in Trivandrum`,
    `- [Services](${absoluteUrl("/services")}): ${services.map((s) => s.title).join("; ")}`,
    `- [About](${absoluteUrl("/about")}): who we are and how we work`,
    `- [FAQ](${absoluteUrl("/faq")}): buying land, flats and houses in Trivandrum`,
    `- [Contact](${absoluteUrl("/contact")}): call, WhatsApp or send an enquiry`,
    "",
    "## Property types",
    ...propertyTypePages.map(
      (t) => `- [${t.seoTitle}](${absoluteUrl(`/trivandrum/${t.slug}`)}): ${t.seoDescription}`
    ),
    "",
    "## Areas",
    ...locations.map(
      (l) => `- [${l.name}](${absoluteUrl(`/locations/${l.slug}`)}): ${l.seoDescription}`
    ),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
