import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { getXidmetlerPage } from "@/lib/xidmetler";
import {
  jsonLd,
  urlOf,
  breadcrumbSchema,
  collectionPageSchema,
  faqPageX,
  parseFaqsFromMarkdown,
  type BreadcrumbItem,
} from "@/lib/schema";
import { getSettings } from "@/lib/data";
import { XidmetlerShell } from "@/components/xidmetler-shell";

export const instant = false;

/** /xidmetler hub səhifəsi — hər üç dildə indexable. */
export function generateStaticParams() {
  return ["az", "en", "ru"].map((locale) => ({ locale }));
}

function localizedPath(p: string, locale: string) {
  return locale === "az" ? p : `/${locale}${p}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const page = getXidmetlerPage("/xidmetler", locale);
  if (!page) return {};
  const canonical = localizedPath("/xidmetler", locale);
  const ogLocale = locale === "ru" ? "ru_RU" : locale === "en" ? "en_US" : "az_AZ";
  return {
    title: page.title,
    description: page.metaDescription,
    alternates: {
      canonical,
      languages: { az: "/xidmetler", en: "/en/xidmetler", ru: "/ru/xidmetler", "x-default": "/xidmetler" },
    },
    openGraph: {
      type: "website",
      siteName: "Yumaq",
      url: canonical,
      title: page.title,
      description: page.metaDescription,
      locale: ogLocale as "en_US",
      images: [
        { url: "/images/og-cover.jpg", width: 1200, height: 630, alt: "Yumaq grooming salonu" },
      ],
    },
    twitter: { card: "summary_large_image", title: page.title, description: page.metaDescription },
  };
}

export default async function XidmetlerHubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const page = getXidmetlerPage("/xidmetler", locale);
  if (!page) return null;
  const settings = await getSettings();

  // breadcrumb label-lar front matter-dan (hub: [Home, Services] / [Ana səhifə, Xidmətlər])
  const crumbs: BreadcrumbItem[] = [
    { name: page.breadcrumb[0] ?? "Home", path: "/" },
    { name: page.breadcrumb[1] ?? "Services", path: "/xidmetler" },
  ];

  const canonical = urlOf(localizedPath("/xidmetler", locale));
  const faqs = parseFaqsFromMarkdown(page.content);

  const schema = jsonLd(
    collectionPageSchema({
      name: page.h1,
      description: page.metaDescription,
      url: canonical,
      items: ["/xidmetler/it-grooming", "/xidmetler/pisik-grooming"],
      locale,
    }),
    faqPageX(canonical, faqs),
    breadcrumbSchema(canonical, crumbs),
  );

  return (
    <>
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />}
      <XidmetlerShell page={page} crumbs={crumbs} settings={settings} locale={locale} />
    </>
  );
}
