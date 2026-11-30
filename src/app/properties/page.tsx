import { getPageCopy, pageMetadata } from "@/lib/cms/pages";
import { getSettings } from "@/lib/cms/store";
import { getContent } from "@/lib/cms/store";
import { PageHero } from "@/components/layout/PageHero";
import { PropertiesExplorer } from "@/components/property/PropertiesExplorer";
import { propertyImagery } from "@/data/imagery";
import { JsonLd } from "@/components/seo/JsonLd";
import { coreKeywords } from "@/lib/seo";
import { breadcrumbSchema, webPageSchema } from "@/lib/schema";
import { absoluteUrl } from "@/lib/seo";

const propertiesDescription =
  "Browse houses, villas, flats, land, plots and commercial property for sale in Trivandrum (Thiruvananthapuram) with Golden Acres Real Estates.";

export async function generateMetadata() {
  return pageMetadata({
    title: "Properties for Sale in Trivandrum",
    description: propertiesDescription,
    path: "/properties",
    keywords: coreKeywords,
  });
}

export default async function PropertiesPage() {
  const copy = await getPageCopy("/properties");
  const { brand } = await getSettings();
  const { properties } = await getContent();
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Properties", path: "/properties" },
          ]),
          {
            ...webPageSchema({
              type: "CollectionPage",
              name: "Properties for sale in Trivandrum",
              description: propertiesDescription,
              path: "/properties",
            ...(copy?.heading && { name: copy.heading }),
            ...(copy?.introduction && { description: copy.introduction }),
          }),
            mainEntity: {
              "@type": "ItemList",
              itemListElement: properties.map((p, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: p.title,
                url: absoluteUrl(`/properties/${p.slug}`),
              })),
            },
          },
        ]}
      />
      <PageHero
        copy={copy}
        breadcrumb="Properties"
        eyebrow="The portfolio"
        title={
          <>
            Property across <em className="italic text-gold-soft">Trivandrum&apos;s best streets</em>
          </>
        }
        lede={`Houses, apartments, land and commercial spaces in ${brand.serviceAreas.slice(0, 5).join(", ")} and more. Filter by what matters to you — or tell us what you need and we'll search off-market too.`}
        backgroundImage={propertyImagery[0]}
      />
      <section className="py-16 lg:py-24">
        <div className="container-site">
          <PropertiesExplorer properties={properties} />
          <p className="mt-10 text-center text-[13px] text-muted-foreground">
            Listings shown are samples pending final verification — every
            property you&apos;ll actually view comes with checked documents and
            confirmed details from our consultants.
          </p>
        </div>
      </section>
    </>
  );
}
