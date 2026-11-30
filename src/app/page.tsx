import { getPageCopy, pageMetadata } from "@/lib/cms/pages";
import { getContent } from "@/lib/cms/store";
import { Hero } from "@/components/sections/Hero";
import { Introduction } from "@/components/sections/Introduction";
import { FeaturedProperties } from "@/components/sections/FeaturedProperties";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";
import { Testimonials } from "@/components/sections/Testimonials";
import { InstagramShowcase } from "@/components/sections/InstagramShowcase";
import { EnquiryCTA } from "@/components/sections/EnquiryCTA";
import { AreasSection } from "@/components/sections/AreasSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqSchema, webPageSchema } from "@/lib/schema";
import { site } from "@/config/social";

export async function generateMetadata() {
  return pageMetadata({
    title: "Golden Acres Real Estates — Real Estate in Trivandrum",
    description:
      "Golden Acres Real Estates (goldenacresrealestate.co.in): Premier property consultants in Trivandrum for land, plots, flats, and luxury villas in Kerala.",
    ogDescription:
      "Premier property consultants in Trivandrum for land, plots, flats & luxury villas in Kerala. Find your dream property.",
    path: "/",
    absoluteTitle: true,
  });
}

export default async function HomePage() {
  const copy = await getPageCopy("/");
  const { generalFaqs, testimonials } = await getContent();
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({
            name: "Golden Acres Real Estates — Real Estate in Trivandrum",
            description:
              "Golden Acres Real Estates (goldenacresrealestate.co.in): Premier property consultants in Trivandrum for land, plots, flats, and luxury villas in Kerala.",
            path: "/",
            ...(copy?.heading && { name: copy.heading }),
            ...(copy?.introduction && { description: copy.introduction }),
          }),
          faqSchema(generalFaqs),
        ]}
      />
      <Hero copy={copy} />
      <Introduction />
      <FeaturedProperties />
      <WhyChooseUs />
      <ServicesSection />
      <FeaturedProjects />
      <Testimonials items={testimonials} />
      <InstagramShowcase />
      <AreasSection />
      <FaqSection
        faqs={generalFaqs}
        title={
          <>
            Property in Trivandrum, <em className="italic text-gold-deep">answered</em>
          </>
        }
        lede="Quick answers on areas, documents and how we work."
      />
      <EnquiryCTA />
      {/* aria-label for skip-link target sanity */}
      <span className="sr-only">{site.name}</span>
    </>
  );
}
