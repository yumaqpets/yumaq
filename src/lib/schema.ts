import { site } from "./site";

// JSON-LD URL-ləri üçün MÜTLƏQ domenlər üçün prod base — localhost JSON-LD-yə
// girə bilməz. site.url lokalda localhost ola bilər, buna görə sabit istifadə edirik.
export const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://yumaqpets.az";
export const urlOf = (path: string) => `${BASE_URL}${path}`;

/**
 * Bütün sxemlərdə istifadə edilən vahid biznes adı (sahib təsdiqləyib).
 * Görünən nav/loqo üçün `site.name` ("Yumaq") dəyişmir — yalnız structured data.
 */
export const BUSINESS_NAME = "Yumaq Grooming Center";

/**
 * Google Maps / Business Profile ünvanı (sahib verib; izləmə parametri `?g_st=` çıxarılıb).
 * `sameAs` və `hasMap` üçün istifadə olunur.
 */
export const GOOGLE_MAPS_URL = "https://maps.app.goo.gl/2ZZLPDq2w3ydwCSt9";

/** WebSite sxemi — brend adı (Yumaq Grooming Center) və alternativ adlar; yalnız ana səhifədə. */
export function websiteSchema(locale: "az" | "en" | "ru") {
  const url = urlOf("/");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${url}#website`,
    name: BUSINESS_NAME,
    alternateName: ["Yumaq", "Yumaq Pets"],
    url,
    inLanguage: locale,
    publisher: { "@id": `${url}#business` },
  };
}

/** LocalBusiness sxemi — ünvan, telefon, iş saatları, qiymət aralığı, sameAs. */
export function localBusinessSchema(locale: "az" | "en" | "ru") {
  const name = BUSINESS_NAME;
  const url = urlOf("/");
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${url}#business`,
    name,
    alternateName: ["Yumaq", "Yumaq Pets"],
    image: [`${urlOf("/images/yumaq-logo.png")}`],
    url,
    telephone: `+${site.phoneRaw}`, // E.164 (phoneRaw plussuzdur)
    priceRange: "10-40 AZN",
    email: "yumaqpetshop@gmail.com",
    areaServed: { "@type": "City", name: "Baku" },
    sameAs: [site.social.instagram, site.social.tiktok, GOOGLE_MAPS_URL],
    hasMap: GOOGLE_MAPS_URL,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Ceyhun Hacıbəyli küç. 96",
      addressLocality: "Bakı",
      addressCountry: "AZ",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 40.37767,
      longitude: 49.89201,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "11:00",
        closes: "20:00",
      },
    ],
    // Dilə uyğun sahələr
    ...(locale === "az" && {
      description:
        "Bakıda it və pişik üçün peşəkar grooming salonu: yuma, saç kəsimi, dırnaq və qulaq baxımı. 20 AZN-dən.",
    }),
    ...(locale === "en" && {
      description:
        "Professional dog and cat grooming salon in Baku: bath, haircut, nail and ear care from 20 AZN.",
    }),
    ...(locale === "ru" && {
      description:
        "Профессиональный груминг салон для собак и кошек в Баку: купание, стрижка, когти и уши от 20 AZN.",
    }),
  };
}

/** Article sxemi — hər blog məqaləsi üçün. publishedAt ISO 8601-ə çevrilir (Google tələbi). */
export function articleSchema(opts: {
  title: string;
  description?: string | null;
  url: string;
  image?: string | null;
  author?: string | null;
  publishedAt: string;
  locale?: string;
}) {
  let iso: string | undefined;
  try {
    const d = new Date(opts.publishedAt);
    if (!Number.isNaN(d.getTime())) iso = d.toISOString();
  } catch {
    iso = undefined;
  }
  const obj: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: opts.title,
    description: opts.description ?? undefined,
    url: opts.url,
    ...(opts.image ? { image: opts.image } : {}),
    // "Yumaq Komandası" adam deyil → team kimi Organization istifadə edirik
    // (canlı author Person deyil; real müəllif adı varsa Person-a keçilə bilər).
    ...(opts.author
      ? {
          author: {
            "@type": "Organization",
            name: BUSINESS_NAME,
            url: BASE_URL,
          },
        }
      : {}),
    publisher: {
      "@type": "Organization",
      name: BUSINESS_NAME,
      logo: { "@type": "ImageObject", url: `${urlOf("/images/yumaq-logo.png")}` },
    },
    ...(opts.locale ? { inLanguage: opts.locale } : {}),
    ...(iso ? { datePublished: iso, dateModified: iso } : {}),
    mainEntityOfPage: opts.url,
  };
  return obj;
}

/** FAQPage sxemi — məqalədəki "## Tez-tez verilən suallar" bölməsindən çıxarılır. */
export function faqPageSchema(
  url: string,
  faqs: { question: string; answer: string }[],
) {
  if (faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
    ...{},
  };
}

/** JSON-LD script html-sini qaytarır (next dev-də dangerouslySetInnerHTML üçün). */
export function jsonLd(...schemas: (object | null | undefined)[]) {
  const valid = schemas.filter((s): s is object => !!s);
  if (valid.length === 0) return null;
  const json = JSON.stringify(valid);
  return json;
}

// ---------------------------------------------------------------------------
// Xidmətlər bölməsi üçün schema köməkçiləri (Task 1)
// ---------------------------------------------------------------------------
export type BreadcrumbItem = { name: string; path: string };
export type Faq = { question: string; answer: string };

/** BreadcrumbList JSON-LD. */
export function breadcrumbSchema(url: string, items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${BASE_URL}${it.path}`,
    })),
  };
}

/** CollectionPage (hub + category) — ItemList ilə. */
export function collectionPageSchema(opts: {
  name: string;
  description: string;
  url: string;
  items: string[];
  locale?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: opts.name,
    description: opts.description,
    url: opts.url,
    inLanguage: opts.locale ?? "az",
    isPartOf: { "@id": `${BASE_URL}/#business` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: opts.items.map((u, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${BASE_URL}${u}`,
      })),
    },
  };
}

/** Service — hər xidmət səhifəsi üçün. */
export function serviceSchema(opts: {
  name: string;
  description: string;
  url: string;
  minPrice?: number | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    serviceType: `Grooming: ${opts.name}`,
    description: opts.description,
    url: opts.url,
    provider: { "@id": `${BASE_URL}/#business` },
    areaServed: { "@type": "City", name: "Bakı" },
    ...(opts.minPrice
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "AZN",
            priceSpecification: {
              "@type": "PriceSpecification",
              minPrice: opts.minPrice,
              priceCurrency: "AZN",
            },
          },
        }
      : {}),
  };
}

/** FAQPage — görünən FAQ-dan yaradılır (mətn birebir görünən olmalıdır). */
export function faqPageX(url: string, faqs: Faq[]) {
  if (faqs.length === 0) return null;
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

/** Markdown-da "## Tez-tez verilən suallar" bölməsindən FAQ-ları çıxarır. */
export function parseFaqsFromMarkdown(content: string): Faq[] {
  const idx = content.indexOf("## Tez-tez verilən suallar");
  const section = idx >= 0 ? content.slice(idx) : content;
  const faqs: Faq[] = [];
  const regex = /###\s+([^\n]+)\n+([\s\S]*?)(?=\n###\s|\n##\s|$)/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(section)) !== null) {
    const answer = m[2]
      .replace(/[#>*_`|]/g, "")
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .join(" ");
    if (answer) faqs.push({ question: m[1].trim(), answer });
  }
  return faqs;
}

/** Content-dən "N AZN-dən" birinci qiyməti çıxarır (Service offers üçün). */
export function extractMinPrice(content: string): number | null {
  let m = content.match(/Qiymət\s+\*\*(\d+)\s*AZN-dən\*\*/);
  if (!m) m = content.match(/(\d+)\s*AZN-dən/);
  return m ? parseInt(m[1], 10) : null;
}

/** AboutPage JSON-LD — mövcud LocalBusiness @id-nə (https://yumaqpets.az/#business) bağlanır. */
export function aboutPageSchema(opts: {
  url: string;
  name: string;
  description?: string;
  locale?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: opts.name,
    description: opts.description ?? undefined,
    url: opts.url,
    mainEntity: { "@id": `${BASE_URL}/#business` },
    ...(opts.locale ? { inLanguage: opts.locale } : {}),
    isPartOf: { "@id": `${BASE_URL}/#business` },
  };
}