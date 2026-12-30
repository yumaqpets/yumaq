import { SiteHeader } from "@/components/site-header";
import { Hero } from "@/components/hero";
import { ServicesSection } from "@/components/services-section";
import { ProcessSection } from "@/components/process-section";
import { GallerySection } from "@/components/gallery";
import { TestimonialsSection } from "@/components/testimonials-section";
import { CtaBand } from "@/components/cta-band";
import { HomeSeoBlock } from "@/components/home-seo-block";
import { hasHomeSeoBlock } from "@/lib/home-seo-block";
import { SiteFooter } from "@/components/site-footer";
import { getGallery, getServices, getSettings } from "@/lib/data";
import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { localBusinessSchema, websiteSchema, jsonLd } from "@/lib/schema";
import type { Metadata } from "next";

export const instant = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** Ana səhifə üçün dil-əsaslı SEO title + description.
 *  AZ-də xüsusi SEO mətn blokunun title/meta istifadə olunur; EN/RU mesaj faylından. */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  // AZ: xüsusi SEO mətn blokunun title/meta (mesaj faylında seoTitle/seoDescription);
  // EN/RU: adi meta + eyni dəyərlər fallback.
  const baseT = t("seoTitle");
  const title = baseT && locale === "az" ? baseT : t("title");
  const descT = t("seoDescription");
  const description = descT && locale === "az" ? descT : t("description");
  return {
    title,
    description,
    alternates: {
      canonical: locale === "az" ? "/" : `/${locale}`,
      languages: {
        az: "/",
        en: "/en",
        ru: "/ru",
        "x-default": "/",
      },
    },
    openGraph: {
      type: "website",
      siteName: "Yumaq",
      url: locale === "az" ? "/" : `/${locale}`,
      title,
      description,
      images: [
        {
          url: "/images/og-cover.jpg",
          width: 1200,
          height: 630,
          alt: "Yumaq grooming salonu — Bakıda it və pişik baxımı",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const schema = jsonLd(
    localBusinessSchema(locale as "az" | "en" | "ru"),
    websiteSchema(locale as "az" | "en" | "ru"),
  );

  const [services, gallery, settings] = await Promise.all([
    getServices(),
    getGallery(),
    getSettings(),
  ]);

  return (
    <>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schema }}
        />
      )}
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <ServicesSection services={services} />
        {/* Görünən SEO mətn bloku — AZ və EN (RU üçün məzmun faylı hələ yoxdur) */}
        {hasHomeSeoBlock(locale) && <HomeSeoBlock locale={locale} />}
        <ProcessSection />
        <GallerySection items={gallery} />
        <TestimonialsSection />
        <CtaBand />
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
