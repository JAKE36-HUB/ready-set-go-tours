import { absoluteUrl, SITE_URL } from "@/lib/seo";
import { jsonForScript } from "@/lib/security";

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const LOGO_URL = `${SITE_URL}/icon.png`;

interface BreadcrumbItem {
  name: string;
  item: string;
}

export function BreadcrumbJsonLd({ items }: { items: BreadcrumbItem[] }) {
  if (!items.length) return null;
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.item),
    })),
  };
  return (
    <script
      id="breadcrumb-jsonld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonForScript(schema) }}
    />
  );
}

export function TourPackageJsonLd({
  name,
  description,
  image,
  images,
  price,
  duration,
  url,
  sku,
  category,
  country,
  accommodation,
  meals,
  transport,
}: {
  name: string;
  description: string;
  image: string;
  images?: string[];
  price?: number | null;
  duration: string;
  url: string;
  sku?: string;
  category?: string;
  country?: string;
  accommodation?: string | null;
  meals?: string | null;
  transport?: string | null;
}) {
  const pageUrl = absoluteUrl(url);
  const imageList = Array.from(new Set([image, ...(images ?? [])].filter(Boolean))).map((src) =>
    absoluteUrl(src)
  );
  const properties: { name: string; value: string }[] = [{ name: "Duration", value: duration }];
  if (category) properties.push({ name: "Trip type", value: category });
  if (country) properties.push({ name: "Destination", value: country });
  if (accommodation) properties.push({ name: "Accommodation", value: accommodation });
  if (meals) properties.push({ name: "Meals", value: meals });
  if (transport) properties.push({ name: "Transport", value: transport });

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    image: imageList,
    url: pageUrl,
    brand: {
      "@type": "Brand",
      name: "Ready Set Go Safaris",
    },
    additionalProperty: properties.map((prop) => ({
      "@type": "PropertyValue",
      name: prop.name,
      value: prop.value,
    })),
  };
  if (sku) schema.sku = sku;
  if (category) schema.category = category;
  if (price != null && price > 0) {
    schema.offers = {
      "@type": "Offer",
      price,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: pageUrl,
      seller: { "@id": ORGANIZATION_ID },
    };
  }
  return (
    <script
      id="tour-package-jsonld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonForScript(schema) }}
    />
  );
}

export function ArticleJsonLd({
  title,
  description,
  image,
  url,
  datePublished,
  dateModified,
  authorName,
}: {
  title: string;
  description: string;
  image: string;
  url: string;
  datePublished?: string;
  dateModified?: string;
  authorName?: string;
}) {
  const pageUrl = absoluteUrl(url);
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    image: [absoluteUrl(image)],
    url: pageUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": pageUrl,
    },
    author: {
      "@type": "Person",
      name: authorName || "Ready Set Go Tours & Travel",
    },
    publisher: {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: "Ready Set Go Safaris",
      logo: {
        "@type": "ImageObject",
        url: LOGO_URL,
      },
    },
  };
  if (datePublished) schema.datePublished = datePublished;
  if (dateModified || datePublished) schema.dateModified = dateModified || datePublished;
  return (
    <script
      id="article-jsonld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonForScript(schema) }}
    />
  );
}

export function FaqJsonLd({ faqs }: { faqs: { q: string; a: string }[] }) {
  if (!faqs.length) return null;
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };
  return (
    <script
      id="faq-jsonld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonForScript(schema) }}
    />
  );
}

/**
 * Review / AggregateRating markup built only from the testimonials actually
 * published on the page. Ratings and review counts are calculated from those
 * visible items rather than hard-coded or inflated.
 */
export function ReviewsJsonLd({
  testimonials,
}: {
  testimonials: { name: string; text: string; rating: number; location?: string }[];
}) {
  const valid = testimonials.filter((t) => Number.isFinite(t.rating) && t.rating > 0 && t.rating <= 5);
  if (!valid.length) return null;

  const average = valid.reduce((sum, t) => sum + t.rating, 0) / valid.length;
  const schema = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": ORGANIZATION_ID,
    name: "Ready Set Go Safaris",
    url: SITE_URL,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: average.toFixed(1),
      reviewCount: valid.length,
      bestRating: 5,
      worstRating: 1,
    },
    review: valid.map((t) => ({
      "@type": "Review",
      author: {
        "@type": "Person",
        name: t.name,
      },
      reviewRating: {
        "@type": "Rating",
        ratingValue: t.rating,
        bestRating: 5,
        worstRating: 1,
      },
      reviewBody: t.text,
      itemReviewed: {
        "@type": "TravelAgency",
        "@id": ORGANIZATION_ID,
        name: "Ready Set Go Safaris",
      },
    })),
  };
  return (
    <script
      id="reviews-jsonld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonForScript(schema) }}
    />
  );
}

export function ServiceJsonLd({
  name,
  description,
  image,
  url,
}: {
  name: string;
  description: string;
  image: string;
  url: string;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    image: image ? absoluteUrl(image) : undefined,
    url: absoluteUrl(url),
    provider: { "@id": ORGANIZATION_ID },
    areaServed: [
      { "@type": "Country", name: "Kenya" },
      { "@type": "Country", name: "Tanzania" },
    ],
  };
  return (
    <script
      id="service-jsonld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonForScript(schema) }}
    />
  );
}
