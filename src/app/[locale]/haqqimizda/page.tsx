import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BlogMarkdown } from "@/components/blog-markdown";
import { getSettings } from "@/lib/data";
import { getAboutPage, dropAboutLeadingH1 } from "@/lib/haqqimizda";
import { aboutPageSchema, jsonLd, urlOf, breadcrumbSchema, type BreadcrumbItem } from "@/lib/schema";
import { routing } from "@/i18n/routing";

export const instant = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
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
  const page = getAboutPage(locale);
  if (!page) return { title: "Haqqımızda | Yumaq" };
  const path = "/haqqimizda";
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

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const page = getAboutPage(locale);
  if (!page) notFound();
  const settings = await getSettings();
  const path = "/haqqimizda";
  const canonical = urlOf(localizedPath(path, locale));

  const crumbs: BreadcrumbItem[] = [
    { name: page.breadcrumb[0] ?? "Home", path: "/" },
    { name: page.breadcrumb[1] ?? "Haqqımızda", path: "/haqqimizda" },
  ];

  const schema = jsonLd(
    aboutPageSchema({
      url: canonical,
      name: page.h1,
      description: page.metaDescription,
      locale,
    }),
    breadcrumbSchema(canonical, crumbs),
  );

  return (
    <>
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />}
      <SiteHeader />
      <main className="flex-1 bg-white">
        <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
          <nav aria-label="breadcrumb" className="mb-6 text-sm">
            <ol className="flex flex-wrap items-center gap-1.5 text-slate-500">
              {crumbs.map((c, i) => (
                <li key={c.path} className="flex items-center gap-1.5">
                  {i > 0 && <span className="text-slate-300">/</span>}
                  {i === crumbs.length - 1 ? (
                    <span className="font-medium text-brand-navy">{c.name}</span>
                  ) : (
                    <Link
                      href={c.path as Parameters<typeof Link>[0]["href"]}
                      className="hover:text-brand-teal hover:underline"
                    >
                      {c.name}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>

          <h1 className="mt-6 text-3xl font-bold leading-tight text-brand-navy sm:text-4xl">
            {page.h1}
          </h1>

          <div className="mt-8">
            {/* İlk "# H1" kəsilir; daxili bağlantılar locale-aware (no /en/en/) */}
            <BlogMarkdown content={dropAboutLeadingH1(page.content)} locale={locale} />
          </div>
        </article>
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
