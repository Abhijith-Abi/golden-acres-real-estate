import { getSettings } from "@/lib/cms/store";
import { getContent } from "@/lib/cms/store";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  BedDouble,
  Bath,
  Ruler,
  CheckCircle2,
  LayoutTemplate,
} from "lucide-react";
import { PropertyGallery } from "@/components/property/PropertyGallery";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { PropertyCard } from "@/components/property/PropertyCard";
import { SectionHeading } from "@/components/ui/section-heading";
import { WhatsAppIcon } from "@/components/ui/icons";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { formatPrice, cn } from "@/lib/utils";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/seo";
import { ORG_ID, breadcrumbSchema, cityEntity, faqSchema, webPageSchema } from "@/lib/schema";
import type { PropertyCategory } from "@/types";

const categoryLabels: Record<PropertyCategory, string> = {
  "house-villa": "House · Villa",
  apartment: "Apartment",
  "land-plot": "Land · Plot",
  commercial: "Commercial",
};


export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { properties } = await getContent();
  const { slug } = await params;
  const property = properties.find(item => item.slug === slug);
  if (!property) return {};
  const priceLabel =
    property.price != null ? formatPrice(property.price) : "Price on request";
  
  const title = property.sample
    ? `${property.title} | ${property.location}`
    : `${property.title} | Property for Sale in ${property.city}`;
  const description = `${property.summary} ${property.area.value.toLocaleString("en-IN")} ${property.area.unit} in ${property.location}, ${property.city}. Asking ${priceLabel}.`;
  const isKulathoor = property.slug.includes("kulathoor");
  const isVetturoad = property.slug.includes("vetturoad");
  const isParottukonam =
    property.location.toLowerCase() === "parottukonam" ||
    property.slug.includes("parottukonam");
  const isKazhakootam = property.location.toLowerCase() === "kazhakootam";
  const locationKeywords = [
    property.title,
    categoryLabels[property.category],
    `property for sale in ${property.location}`,
    `houses for sale in ${property.location}`,
    `real estate in ${property.location} ${property.city}`,
    ...(property.bedrooms ? [`${property.bedrooms} BHK house in ${property.location}`] : []),
    ...(isKazhakootam
      ? [
          "3 BHK Kazhakootam house",
          "3 BHK Kazhakkoottam house",
          "house for sale in Kazhakkoottam",
          "villas in Kazhakootam",
          "house near Technopark",
        ]
      : []),
    ...(isVetturoad
      ? [
          "3 BHK house in Vetturoad Kazhakootam",
          "house near Vetturoad Ramachandra",
          "house for sale in Vetturoad Trivandrum",
          "5 car parking house Kazhakootam",
        ]
      : []),
    ...(isParottukonam
      ? [
          "4 BHK house in Parottukonam",
          "house for sale in Parottukonam Trivandrum",
          "Parottukonam real estate Thiruvananthapuram",
          "house near Nalanchira Kesavadasapuram",
        ]
      : []),
    ...(isKulathoor
      ? [
          "4 BHK house in Kulathoor",
          "house for sale in Kulathoor Kazhakootam",
          "Kulathoor real estate Trivandrum",
          "house near Technopark Kulathoor",
        ]
      : []),
    property.location,
    property.city,
  ];
  const ogDescription = `${property.title.split("(")[0].trim()} in ${property.location}. ${property.area.value.toLocaleString("en-IN")} ${property.area.unit}. Asking ${priceLabel}.`;

  return buildMetadata({
    title,
    description,
    ogDescription,
    path: `/properties/${property.slug}`,
    keywords: locationKeywords,
    image: property.images[0],
    imageAlt: `${property.title} - ${property.area.value} ${property.area.unit} in ${property.location}, ${property.city}`,
    noindex: property.sample,
  });
}

export default async function PropertyDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { contact } = await getSettings();
  const { properties, locations, propertyTypePages } = await getContent();
  const { slug } = await params;
  const property = properties.find(item => item.slug === slug);
  if (!property) notFound();

  const similar = properties.filter(p => p.slug !== slug).sort((a, b) => Number(b.category === property.category) - Number(a.category === property.category)).slice(0, 3);
  const priceLabel =
    property.price != null ? formatPrice(property.price) : "Price on request";

  const availableOptions = (property.availableOptions ?? []).flatMap(option => {
    const listing = properties.find(item => item.slug === option.slug);
    return listing ? [{ ...option, price: listing.price, isCurrent: listing.slug === slug }] : [];
  });
  const locMatch = locations.find(
    (l) => l.name.toLowerCase() === property.location.toLowerCase()
  );
  const catMatch = propertyTypePages.find((t) => t.category === property.category);

  const path = `/properties/${property.slug}`;

  const isKulathoor = property.slug.includes("kulathoor");
  const isChanthavila = property.slug.includes("chanthavila");
  const isVetturoad = property.slug.includes("vetturoad");
  const isParottukonam =
    property.location.toLowerCase() === "parottukonam" ||
    property.slug.includes("parottukonam");
  const plotSpec = property.specifications.find((s) => /plot/i.test(s.label))?.value;
  const waterSpec = property.specifications.find((s) => /water/i.test(s.label))?.value;
  const gasSpec = property.specifications.find((s) => /gas/i.test(s.label))?.value;
  const parkingSpec = property.specifications.find((s) => /parking/i.test(s.label))?.value;
  const roadSpec = property.specifications.find((s) => /road/i.test(s.label))?.value;

  const propertyFaqs = [
    {
      question: `What is the asking price and size of this ${property.location} property?`,
      answer: `The asking price is ${priceLabel} for ${property.area.value.toLocaleString("en-IN")} ${property.area.unit}${plotSpec ? ` on a ${plotSpec} plot` : ""}${property.bedrooms ? ` (${property.bedrooms} BHK)` : ""} in ${isKulathoor ? "Kulathoor, Kazhakootam" : isVetturoad ? "Vetturoad, Kazhakootam" : isChanthavila ? "Chanthavila, Kazhakootam" : property.location}, ${property.city}.`,
    },
    ...(waterSpec || gasSpec || parkingSpec || roadSpec
      ? [
          {
            question: "What road access, parking, and utility features are included?",
            answer: `This property includes ${[roadSpec, parkingSpec, waterSpec, gasSpec].filter(Boolean).join(", ")}.`,
          },
        ]
      : []),
    {
      question: "Where is the property located and how is connectivity?",
      answer: isKulathoor
        ? "Located in Kulathoor (Kazhakootam / Kazhakkoottam), Thiruvananthapuram, with quick access to Technopark, Kulathoor Junction, and the NH 66 bypass."
        : isVetturoad
        ? "Located near Vetturoad (900 meters from Vetturoad Ramachandra and 2 km from Kazhakootam / Kazhakkoottam Junction), Thiruvananthapuram, with convenient access to NH 66 and Technopark."
        : isParottukonam
        ? "Located in Parottukonam, Thiruvananthapuram, with 7-meter road frontage and quick connectivity to Nalanchira, Kesavadasapuram, Pattom, and MC Road."
        : isChanthavila
        ? "Located in Chanthavila (Kazhakootam / Kazhakkoottam), Thiruvananthapuram, near Technopark Phases 1–3, Kariavattom, and the NH 66 bypass."
        : `Located in ${property.location}, ${property.city}, Kerala, with convenient access to local schools, hospitals, and main road links.`,
    },
    {
      question: "How can I schedule a site visit or verify documents?",
      answer: `Call or WhatsApp Golden Acres Real Estates at ${contact.phone.display} or submit the enquiry form on this page to arrange an accompanied site visit and title document review.`,
    },
  ];

  const listingSchema = property.sample
    ? null
    : {
        "@context": "https://schema.org",
        "@type": "RealEstateListing",
        "@id": absoluteUrl(`${path}#listing`),
        url: absoluteUrl(path),
        name: property.title,
        description: property.description.join(" "),
        image: property.images.map((img) => absoluteUrl(img)),
        inLanguage: "en-IN",
        publisher: { "@id": ORG_ID },
        mainEntity: {
          "@type":
            property.category === "house-villa"
              ? "SingleFamilyResidence"
              : property.category === "apartment"
              ? "Apartment"
              : property.category === "land-plot"
              ? "Landform"
              : "CommercialBuilding",
          "@id": absoluteUrl(`${path}#residence`),
          name: property.title,
          description: property.description.join(" "),
          image: property.images.map((img) => absoluteUrl(img)),
          floorSize: {
            "@type": "QuantitativeValue",
            value: property.area.value,
            unitText: property.area.unit,
            unitCode: property.area.unit === "sq.ft" ? "FTK" : undefined,
          },
          ...(property.bedrooms != null ? { numberOfBedrooms: property.bedrooms } : {}),
          ...(property.bathrooms != null ? { numberOfBathroomsTotal: property.bathrooms } : {}),
          address: {
            "@type": "PostalAddress",
            streetAddress: isKulathoor
              ? "Kulathoor"
              : isVetturoad
              ? "Vetturoad"
              : isParottukonam
              ? "Parottukonam"
              : isChanthavila
              ? "Chanthavila"
              : property.location,
            addressLocality: property.location,
            addressRegion: "Kerala",
            postalCode: isKulathoor
              ? "695583"
              : isVetturoad
              ? "695582"
              : isParottukonam
              ? "695015"
              : isChanthavila
              ? "695584"
              : "695001",
            addressCountry: "IN",
          },
          geo: {
            "@type": "GeoCoordinates",
            latitude: isKulathoor ? 8.5567 : isVetturoad ? 8.5735 : isParottukonam ? 8.5453 : isChanthavila ? 8.5872 : 8.5241,
            longitude: isKulathoor ? 76.8794 : isVetturoad ? 76.8672 : isParottukonam ? 76.9355 : isChanthavila ? 76.8687 : 76.9366,
          },
          amenityFeature: property.amenities.map((item) => ({
            "@type": "LocationFeatureSpecification",
            name: item,
            value: true,
          })),
          containedInPlace: cityEntity,
        },
        ...(property.price != null && property.status === "available"
          ? {
              offers: {
                "@type": "Offer",
                price: property.price,
                priceCurrency: "INR",
                priceSpecification: {
                  "@type": "UnitPriceSpecification",
                  price: property.price,
                  priceCurrency: "INR",
                },
                availability: "https://schema.org/InStock",
                businessFunction: "https://schema.org/SellAction",
                url: absoluteUrl(path),
                seller: { "@id": ORG_ID },
              },
            }
          : {}),
      };

  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Properties", path: "/properties" },
            ...(locMatch ? [{ name: locMatch.name, path: `/locations/${locMatch.slug}` }] : []),
            { name: property.title, path },
          ]),
          ...(listingSchema
            ? [listingSchema]
            : [
                webPageSchema({
                  name: property.title,
                  description: property.summary,
                  path,
                }),
              ]),
          ...(propertyFaqs.length > 0 ? [faqSchema(propertyFaqs)] : []),
        ]}
      />

      {/* Header band with Property Hero Image Backdrop */}
      <section className="relative overflow-hidden bg-charcoal pb-12 pt-32 text-ivory sm:pt-36 lg:pt-40 border-b border-ivory/10">
        <div className="absolute inset-0 overflow-hidden">
          <Image
            src={property.images[0]}
            alt={property.title}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-charcoal/95 via-charcoal/80 to-charcoal/95" />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal/90 via-charcoal/50 to-transparent" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(212,175,55,0.08)_0%,_transparent_70%)]" />
        </div>
        <div className="container-site relative z-10">
          <nav aria-label="Breadcrumb" className="mb-6 text-[11px] uppercase tracking-[0.24em] text-ivory/45">
            <Link href="/" className="hover:text-gold-soft transition-colors">Home</Link>
            <span aria-hidden className="mx-2.5 text-ivory/25">/</span>
            <Link href="/properties" className="hover:text-gold-soft transition-colors">Properties</Link>
            {locMatch && (
              <>
                <span aria-hidden className="mx-2.5 text-ivory/25">/</span>
                <Link href={`/locations/${locMatch.slug}`} className="hover:text-gold-soft transition-colors">
                  {property.location}
                </Link>
              </>
            )}
            <span aria-hidden className="mx-2.5 text-ivory/25">/</span>
            <span className="text-gold-soft truncate max-w-[240px] inline-block align-bottom">{property.title}</span>
          </nav>
          {catMatch ? (
            <Link
              href={`/trivandrum/${catMatch.slug}`}
              className="eyebrow inline-block text-gold-soft hover:underline transition-colors"
            >
              {categoryLabels[property.category]} in Trivandrum
            </Link>
          ) : (
            <p className="eyebrow text-gold-soft">{categoryLabels[property.category]}</p>
          )}
          <h1 className="mt-4 max-w-3xl text-balance font-serif text-4xl font-light leading-[1.1] sm:text-5xl">
            {property.title}
          </h1>
          <p className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ivory/65">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4 text-gold-soft" />
              {property.location}, {property.city}
            </span>
            {property.bedrooms != null && (
              <span className="inline-flex items-center gap-1.5">
                <BedDouble className="size-4 text-gold-soft" /> {property.bedrooms} Bedrooms
              </span>
            )}
            {property.bathrooms != null && (
              <span className="inline-flex items-center gap-1.5">
                <Bath className="size-4 text-gold-soft" /> {property.bathrooms} Bathrooms
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Ruler className="size-4 text-gold-soft" />
              {property.area.value.toLocaleString("en-IN")} {property.area.unit}
            </span>
          </p>
          {property.sample && (
            <p className="mt-4 inline-block border border-ivory/25 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-ivory/60">
              Sample listing — full details on enquiry
            </p>
          )}
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container-site grid gap-12 lg:grid-cols-[1.55fr_1fr] lg:gap-14">
          {/* Left: gallery + description + specs.
              min-w-0 is critical: without it the grid track sizes to the
              Swiper slides' min-content, which feeds back into Swiper's
              slide-width measurement and the layout grows unbounded. */}
          <div className="min-w-0">
            <PropertyGallery property={property} />

            {/* Price + quick facts bar */}
            <div className="glass-light mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-charcoal/10 p-6 shadow-sm">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                  Asking price
                </p>
                <p className="mt-1 font-serif text-2xl text-charcoal sm:text-3xl">
                  {priceLabel}
                </p>
                {property.price == null && (
                  <p className="mt-1 text-[12px] text-muted-foreground">
                    Shared after our consultant confirms current details with you.
                  </p>
                )}
              </div>
              <a
                href={buildWhatsAppUrl(contact.whatsapp.number, "I'd like details about this property.", {
                  property: { title: property.title, location: property.location, slug: property.slug },
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2.5 bg-[#25D366] px-6 text-[12px] font-medium uppercase tracking-[0.16em] text-white transition-transform hover:scale-[1.02]"
              >
                <WhatsAppIcon className="size-4.5" />
                WhatsApp Enquiry
              </a>
            </div>

            {/* Mobile quick-enquire — jumps straight to the enquiry form */}
            <div className="mt-4 lg:hidden">
              <a
                href="#enquiry"
                className="flex h-13 w-full items-center justify-center gap-3 bg-charcoal text-[12px] font-medium uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-charcoal-soft"
              >
                Enquire Now
                <span aria-hidden>↓</span>
              </a>
            </div>

            {/* Available Project Configurations / Options */}
            {availableOptions.length > 0 && (
              <div className="mt-8 rounded-xl border border-gold/30 bg-secondary/30 p-6 sm:p-7 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="eyebrow text-gold-deep">Project Configurations</p>
                    <h2 className="mt-1 font-serif text-xl font-light text-charcoal sm:text-2xl">
                      Available Villa Options
                    </h2>
                  </div>
                  <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-deep border border-gold/25">
                    {availableOptions.length} Units Available
                  </span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Available configurations for this property
                </p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {availableOptions.map((opt, i) => (
                    <div
                      key={i}
                      className={cn(
                        "relative flex flex-col justify-between rounded-xl border p-5 transition-all",
                        opt.isCurrent
                          ? "border-gold bg-card shadow-md ring-2 ring-gold/40"
                          : "border-charcoal/15 bg-white/80 hover:border-gold hover:shadow-sm"
                      )}
                    >
                      {opt.isCurrent && (
                        <span className="absolute -top-3 right-4 rounded-full bg-charcoal px-3 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-gold-soft border border-gold/30">
                          Current Selection
                        </span>
                      )}
                      <div>
                        <h3 className="font-serif text-lg font-light text-charcoal">
                          {opt.title}
                        </h3>
                        <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                          <p className="flex justify-between">
                            <span>Plot Extent:</span>
                            <strong className="text-charcoal font-medium">{opt.plot}</strong>
                          </p>
                          <p className="flex justify-between">
                            <span>Built-up Area:</span>
                            <strong className="text-charcoal font-medium">{opt.builtUp}</strong>
                          </p>
                          <p className="flex justify-between">
                            <span>Asking Price:</span>
                            <strong className="text-gold-deep font-semibold text-sm">
                              {formatPrice(opt.price) || "Price on request"}
                            </strong>
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 pt-3 border-t border-charcoal/10">
                        {opt.isCurrent ? (
                          <span className="block text-center text-xs font-semibold uppercase tracking-wider text-gold-deep">
                            ✓ Currently Viewing
                          </span>
                        ) : (
                          <Link
                            href={`/properties/${opt.slug}`}
                            className="flex h-10 w-full items-center justify-center rounded-lg bg-charcoal text-xs font-medium uppercase tracking-wider text-ivory transition-colors hover:bg-gold hover:text-charcoal"
                          >
                            View This Option →
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <div className="mt-12">
              <h2 className="font-serif text-2xl font-light text-charcoal sm:text-3xl">
                About this property
              </h2>
              <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-muted-foreground">
                {property.description.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>

            {/* Specifications */}
            <div className="mt-12">
              <h2 className="font-serif text-2xl font-light text-charcoal sm:text-3xl">
                Specifications
              </h2>
              <dl className="glass-light mt-5 grid grid-cols-1 overflow-hidden rounded-xl border border-charcoal/10 sm:grid-cols-2">
                {property.specifications.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-center justify-between gap-4 border-b border-charcoal/10 px-6 py-4 last:border-b-0 sm:odd:border-r sm:[&:nth-last-child(-n+2)]:border-b-0"
                  >
                    <dt className="text-[13px] text-muted-foreground">{spec.label}</dt>
                    <dd className="text-right text-[13px] font-medium text-charcoal">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Amenities */}
            {property.amenities.length > 0 && (
              <div className="mt-12">
                <h2 className="font-serif text-2xl font-light text-charcoal sm:text-3xl">
                  Amenities & features
                </h2>
                <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {property.amenities.map((a) => (
                    <li key={a} className="flex items-center gap-2.5 text-[14px] text-charcoal/80">
                      <CheckCircle2 className="size-4 shrink-0 text-gold-deep" aria-hidden />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Floor plan — only when supplied */}
            {property.floorPlan && (
              <div className="mt-12">
                <h2 className="flex items-center gap-2.5 font-serif text-2xl font-light text-charcoal sm:text-3xl">
                  <LayoutTemplate className="size-6 text-gold-deep" aria-hidden />
                  Floor plan
                </h2>
                <div className="mt-5 border border-charcoal/10 bg-card p-4">
                  <Image
                    src={property.floorPlan}
                    alt={`Floor plan — ${property.title}`}
                    width={1200}
                    height={850}
                    className="w-full object-contain"
                  />
                </div>
              </div>
            )}

            {/* Map — only when a verified embed exists */}
            {property.mapEmbedUrl && (
              <div className="mt-12">
                <h2 className="font-serif text-2xl font-light text-charcoal sm:text-3xl">
                  Location
                </h2>
                <div className="mt-5 aspect-[16/9] w-full overflow-hidden border border-charcoal/10">
                  <iframe
                    src={property.mapEmbedUrl}
                    title={`Map — ${property.title}`}
                    className="h-full w-full"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <p className="mt-2 text-[12px] text-muted-foreground">
                  Exact location shared on enquiry, to protect the seller&apos;s privacy.
                </p>
              </div>
            )}

            {/* Neighbourhood & Connectivity Hub */}
            <div className="mt-12 rounded-xl border border-charcoal/10 bg-secondary/30 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="eyebrow text-gold-deep">Location & Neighbourhood</p>
                  <h2 className="mt-1 font-serif text-2xl font-light text-charcoal">
                    About {property.location}, {property.city}
                  </h2>
                </div>
                {locMatch && (
                  <Link
                    href={`/locations/${locMatch.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-gold-deep transition-colors hover:text-charcoal"
                  >
                    Explore {property.location} Guide →
                  </Link>
                )}
              </div>
              <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">
                {locMatch?.lede || `Located in ${property.location}, ${property.city}.`}
              </p>
              <div className="mt-6 flex flex-wrap gap-2 text-xs">
                {catMatch && (
                  <Link
                    href={`/trivandrum/${catMatch.slug}`}
                    className="rounded-full border border-charcoal/10 bg-white px-4 py-2 text-charcoal/80 transition-colors hover:border-gold-deep hover:text-gold-deep"
                  >
                    More {categoryLabels[property.category]} in Trivandrum
                  </Link>
                )}
                {locMatch && (
                  <Link
                    href={`/locations/${locMatch.slug}`}
                    className="rounded-full border border-charcoal/10 bg-white px-4 py-2 text-charcoal/80 transition-colors hover:border-gold-deep hover:text-gold-deep"
                  >
                    All Properties in {property.location}
                  </Link>
                )}
                <Link
                  href="/properties"
                  className="rounded-full border border-charcoal/10 bg-white px-4 py-2 text-charcoal/80 transition-colors hover:border-gold-deep hover:text-gold-deep"
                >
                  Browse All Listings
                </Link>
              </div>
            </div>

            {/* Property FAQs */}
            {propertyFaqs.length > 0 && (
              <div className="mt-12">
                <h2 className="font-serif text-2xl font-light text-charcoal sm:text-3xl">
                  Frequently asked questions
                </h2>
                <div className="mt-6 divide-y divide-charcoal/10 rounded-xl border border-charcoal/10 bg-card p-6 shadow-sm">
                  {propertyFaqs.map((faq, i) => (
                    <div key={i} className="py-4 first:pt-0 last:pb-0">
                      <h3 className="text-[15px] font-medium text-charcoal">
                        {faq.question}
                      </h3>
                      <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: sticky enquiry panel */}
          <aside id="enquiry" className="min-w-0 scroll-mt-28 lg:sticky lg:top-28 lg:self-start">
            <div className="glass-light rounded-xl border border-gold/30 p-6 sm:p-8 shadow-[0_12px_40px_rgba(212,175,55,0.08)]">
              <p className="eyebrow">Enquire</p>
              <h2 className="mt-3 font-serif text-2xl font-light leading-snug text-charcoal">
                Ask about this property
              </h2>
              <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
                Send your details and our consultant will call you back with
                price, availability and a viewing slot.
              </p>
              <div className="mt-6">
                <EnquiryForm
                  compact
                  context={{
                    kind: "enquiry",
                    property: {
                      title: property.title,
                      location: property.location,
                      slug: property.slug,
                    },
                  }}
                  defaultPropertyType={property.category}
                  defaultLocation={property.location}
                />
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Similar properties */}
      <section className="bg-secondary/60 py-20 lg:py-28">
        <div className="container-site">
          <SectionHeading
            eyebrow="Keep exploring"
            title={
              <>
                Similar properties <em className="italic text-gold-deep">you may like</em>
              </>
            }
          />
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((p) => (
              <PropertyCard key={p.slug} property={p} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
