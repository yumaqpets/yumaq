import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getSettings } from "@/lib/data";
import {
  getXidmetlerPage,
  XIDMETLER_PATHS,
  type XidmetlerPage,
} from "@/lib/xidmetler";
import {
  jsonLd,
  urlOf,
  breadcrumbSchema,
  collectionPageSchema,
  serviceSchema,
  faqPageX,
  parseFaqsFromMarkdown,
  extractMinPrice,
  type BreadcrumbItem,
} from "@/lib/schema";
import { XidmetlerShell } from "@/components/xidmetler-shell";

export const instant = false;

export function generateStaticParams() {
  const out: { locale: string; segments: string[] }[] = [];
  for (const locale of ["az", "en", "ru"]) {
    for (const p of XIDMETLER_PATHS) {
      const segments = p.split("/").slice(2).filter(Boolean);
      out.push({ locale, segments });
    }
  }
  return out;
}

function resolvePage(segments: string[], locale: string): XidmetlerPage | null {
  return getXidmetlerPage(`/xidmetler/${segments.join("/")}`, locale);
}

function localizedPath(p: string, locale: string) {
  return locale === "az" ? p : `/${locale}${p}`;
}

/** category/service breadcrumbs (labels front matter-dan): [Home, Services, For dogs, Service]. */
function breathe(page: XidmetlerPage, locale: string): BreadcrumbItem[] {
  const parts = page.slug.split("/"); // ["it-grooming","yuma-ve-fircalama"]
  const crumbs: BreadcrumbItem[] = [
    { name: page.breadcrumb[0] ?? "Home", path: "/" },
    { name: page.breadcrumb[1] ?? "Services", path: "/xidmetler" },
  ];
  if (page.pageType === "category") {
    crumbs.push({
      name: page.breadcrumb[2] ?? parts[0],
      path: localizedPath(`/xidmetler/${parts[0]}`, locale),
    });
  } else {
    crumbs.push(
      { name: page.breadcrumb[2] ?? parts[0], path: localizedPath(`/xidmetler/${parts[0]}`, locale) },
      { name: page.breadcrumb[3] ?? parts[1], path: localizedPath(`/xidmetler/${parts.join("/")}`, locale) },
    );
  }
  return crumbs;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; segments: string[] }>;
}): Promise<Metadata> {
  const { locale, segments } = await params;
  const page = resolvePage(segments, locale);
  if (!page) return {};
  const path = `/xidmetler/${segments.join("/")}`;
  const canonical = localizedPath(path, locale);
  const ogLocale = locale === "ru" ? "ru_RU" : locale === "en" ? "en_US" : "az_AZ";
  return {
    title: page.title,
    description: page.metaDescription,
    alternates: {
      canonical,
      languages: {
        az: path,
        en: `/en${path}`,
        ru: `/ru${path}`,
        "x-default": path,
      },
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

export default async function XidmetlerCatchAll({
  params,
}: {
  params: Promise<{ locale: string; segments: string[] }>;
}) {
  const { locale, segments } = await params;
  setRequestLocale(locale);
  const page = resolvePage(segments, locale);
  if (!page) notFound();
  const settings = await getSettings();
  const canonical = urlOf(localizedPath(`/xidmetler/${segments.join("/")}`, locale));

  const crumbs = breathe(page, locale);
  const faqs = parseFaqsFromMarkdown(page.content);

  let listItems: string[] = [];
  if (page.pageType === "category") {
    const base = page.slug.split("/")[0];
    listItems = XIDMETLER_PATHS.filter((s) => s.startsWith(`/xidmetler/${base}/`));
  }

  const schema = jsonLd(
    page.pageType === "service"
      ? serviceSchema({
          name: page.h1,
          description: page.metaDescription,
          url: canonical,
          minPrice: extractMinPrice(page.content),
        })
      : collectionPageSchema({
          name: page.h1,
          description: page.metaDescription,
          url: canonical,
          items: listItems,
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
