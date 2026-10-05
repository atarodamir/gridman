import { JsonLd as JsonLdComponent, type JsonLdProps } from "@/components/json-ld";

// Re-export for convenience
export { JsonLdComponent as JsonLd };
export type { JsonLdProps };

// ─── Site constants ────────────────────────────────────────────────
export const SITE = {
  name: "ApplePlus",
  url: "https://appleplus.ir",
  tagline: "مرجع خرید موبایل اورجینال در ایران",
  description:
    "فروشگاه موبایل اورجینال اپل‌پلاس در اصفهان، خیابان فردوسی. فروش آیفون، سامسونگ و شیائومی با گارانتی ۱۸ ماهه و ارسال رایگان به سراسر ایران. بیش از ۳۴۰ هزار دنبال‌کننده در اینستاگرام.",
  logo: "https://appleplus.ir/logo.png",
  phone: "+983166771234",
  instagram: "https://instagram.com/apple.plus",
  followers: 340000,
  address: {
    locality: "اصفهان",
    region: "اصفهان",
    country: "IR",
    street: "خیابان فردوسی، بازار موبایل، پلاک ۱۲",
    postalCode: "81367",
  },
  geo: { lat: 32.6539, lng: 51.666 }, // Isfahan city center
  openingHours: "Sa-Th 10:00-22:00",
  priceRange: "$$",
} as const;

// ─── Organization schema ───────────────────────────────────────────
export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE.name,
    alternateName: "اپل‌پلاس",
    url: SITE.url,
    logo: SITE.logo,
    description: SITE.description,
    address: {
      "@type": "PostalAddress",
      addressLocality: SITE.address.locality,
      addressRegion: SITE.address.region,
      addressCountry: SITE.address.country,
      streetAddress: SITE.address.street,
      postalCode: SITE.address.postalCode,
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: SITE.phone,
        contactType: "sales",
        availableLanguage: ["fa", "en"],
        areaServed: "IR",
      },
    ],
    sameAs: [SITE.instagram, "https://t.me/appleplus_isfahan"],
    foundingDate: "2010",
  };
}

// ─── WebSite schema + SearchAction ─────────────────────────────────
export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: SITE.url,
    inLanguage: "fa-IR",
    publisher: { "@type": "Organization", name: SITE.name },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE.url}/products?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

// ─── LocalBusiness schema ──────────────────────────────────────────
export function localBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "MobilePhoneStore",
    name: SITE.name,
    alternateName: "اپل‌پلاس اصفهان",
    url: SITE.url,
    telephone: SITE.phone,
    image: SITE.logo,
    priceRange: SITE.priceRange,
    address: {
      "@type": "PostalAddress",
      addressLocality: SITE.address.locality,
      addressRegion: SITE.address.region,
      addressCountry: SITE.address.country,
      streetAddress: SITE.address.street,
      postalCode: SITE.address.postalCode,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: SITE.geo.lat,
      longitude: SITE.geo.lng,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
        opens: "10:00",
        closes: "22:00",
      },
    ],
    sameAs: [SITE.instagram],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.8",
      reviewCount: "1247",
      bestRating: "5",
      worstRating: "1",
    },
  };
}

// ─── BreadcrumbList schema ─────────────────────────────────────────
export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}

// ─── Product schema ────────────────────────────────────────────────
export interface ProductJsonLd {
  name: string;
  slug: string;
  description: string;
  sku: string;
  brand: string;
  price: number;
  discountPrice?: number;
  currency: string;
  availability: "in-stock" | "out-of-stock";
  condition: "new" | "used" | "refurbished";
  warrantyMonths: number;
  images: string[];
  ratingAvg?: number;
  ratingCount?: number;
  priceValidUntil?: string;
}

export function productSchema(p: ProductJsonLd) {
  const offers: Record<string, unknown> = {
    "@type": "Offer",
    url: `${SITE.url}/products/${p.slug}`,
    priceCurrency: p.currency,
    price: Number(p.discountPrice ?? p.price) / 10, // convert rial -> toman for display
    availability:
      p.availability === "in-stock"
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    itemCondition:
      p.condition === "new"
        ? "https://schema.org/NewCondition"
        : p.condition === "used"
        ? "https://schema.org/UsedCondition"
        : "https://schema.org/RefurbishedCondition",
    seller: { "@type": "Organization", name: SITE.name },
  };
  if (p.priceValidUntil) offers.priceValidUntil = p.priceValidUntil;

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    image: p.images,
    description: p.description,
    sku: p.sku,
    brand: { "@type": "Brand", name: p.brand },
    offers,
  };
  if (p.ratingAvg && p.ratingCount && p.ratingCount > 0) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: p.ratingAvg.toFixed(1),
      reviewCount: p.ratingCount,
      bestRating: "5",
      worstRating: "1",
    };
  }
  return schema;
}

// ─── FAQPage schema ────────────────────────────────────────────────
export function faqSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

// ─── Article schema (blog) ─────────────────────────────────────────
export function articleSchema(a: {
  title: string;
  slug: string;
  description: string;
  image?: string;
  author: string;
  datePublished?: string;
  dateModified?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    image: a.image ? [a.image] : undefined,
    author: { "@type": "Person", name: a.author },
    publisher: {
      "@type": "Organization",
      name: SITE.name,
      logo: { "@type": "ImageObject", url: SITE.logo },
    },
    datePublished: a.datePublished,
    dateModified: a.dateModified ?? a.datePublished,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE.url}/blog/${a.slug}`,
    },
    inLanguage: "fa-IR",
  };
}

// ─── ItemList schema (collections / categories) ────────────────────
export function itemListSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      url: it.url,
    })),
  };
}

// ─── HowTo schema (buying guides) ──────────────────────────────────
export function howToSchema(steps: { name: string; text: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "راهنمای خرید موبایل از ApplePlus",
    step: steps.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
    totalTime: "PT15M",
    supply: "کارت بانکی ایرانی، کد ملی",
    tool: "مرورگر وب، اینترنت",
  };
}

// ─── Review + AggregateRating for review section ───────────────────
export function reviewSchema(reviews: {
  author: string;
  rating: number;
  body: string;
  datePublished?: string;
}[]) {
  return reviews.map((r) => ({
    "@context": "https://schema.org",
    "@type": "Review",
    author: { "@type": "Person", name: r.author },
    reviewRating: {
      "@type": "Rating",
      ratingValue: r.rating,
      bestRating: 5,
      worstRating: 1,
    },
    publisher: { "@type": "Organization", name: SITE.name },
    datePublished: r.datePublished,
    reviewBody: r.body,
  }));
}

// ─── SpeakableSpecification (voice assistant optimization) ─────────
export function speakableSchema(url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    url,
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["#hero h1", "#hero p", "#faq h2", "#faq [data-faq-answer]"],
    },
    inLanguage: "fa-IR",
    isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
  };
}

// ─── CollectionPage (category page) ─────────────────────────────────
export function collectionPageSchema(opts: {
  name: string;
  description: string;
  url: string;
  products: { name: string; url: string; price: number }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: opts.name,
    description: opts.description,
    url: opts.url,
    inLanguage: "fa-IR",
    isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: opts.products.length,
      itemListElement: opts.products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: p.url,
        name: p.name,
      })),
    },
  };
}

// ─── VideoObject (testimonials / product videos) ──────────────────
export function videoObjectSchema(opts: {
  name: string;
  description: string;
  thumbnailUrl: string;
  uploadDate: string;
  duration?: string;
  contentUrl?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: opts.name,
    description: opts.description,
    thumbnailUrl: opts.thumbnailUrl,
    uploadDate: opts.uploadDate,
    duration: opts.duration ?? "PT1M30S",
    contentUrl: opts.contentUrl ?? `${SITE.url}/video/${encodeURIComponent(opts.name)}`,
    publisher: { "@type": "Organization", name: SITE.name },
    inLanguage: "fa-IR",
  };
}

// ─── Event (flash sales) ───────────────────────────────────────────
export function eventSchema(opts: {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  url: string;
  offers?: { price: number; priceCurrency: string; availability: string };
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: opts.name,
    description: opts.description,
    startDate: opts.startDate,
    endDate: opts.endDate,
    url: opts.url,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    location: {
      "@type": "VirtualLocation",
      url: opts.url,
    },
    organizer: { "@type": "Organization", name: SITE.name, url: SITE.url },
    ...(opts.offers
      ? {
          offers: {
            "@type": "Offer",
            price: opts.offers.price,
            priceCurrency: opts.offers.priceCurrency,
            availability: opts.offers.availability,
            validFrom: opts.startDate,
          },
        }
      : {}),
  };
}

// ─── Person (blog authors / review authors) ───────────────────────
export function personSchema(opts: {
  name: string;
  jobTitle?: string;
  description?: string;
  url?: string;
  sameAs?: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: opts.name,
    jobTitle: opts.jobTitle,
    description: opts.description,
    url: opts.url ?? `${SITE.url}/about`,
    sameAs: opts.sameAs ?? [SITE.instagram],
    worksFor: { "@type": "Organization", name: SITE.name },
  };
}

// ─── Offer catalog (for product listings) ──────────────────────────
export function offerCatalogSchema(opts: {
  name: string;
  url: string;
  offers: { name: string; price: number | bigint; url: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: opts.name,
    url: opts.url,
    inLanguage: "fa-IR",
    itemListElement: opts.offers.map((o) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Product", name: o.name },
      price: Number(o.price) / 10,
      priceCurrency: "IRR",
      url: o.url,
    })),
  };
}
