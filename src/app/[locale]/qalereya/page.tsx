import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SiteHeader } from "@/components/site-header";
import { GalleryGrid } from "@/components/gallery";
import { CtaBand } from "@/components/cta-band";
import { SiteFooter } from "@/components/site-footer";
import { getGallery, getSettings } from "@/lib/data";
import az from "@/messages/az.json";
import en from "@/messages/en.json";
import ru from "@/messages/ru.json";

const MESSAGES: Record<string, typeof az> = { az, en, ru };

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const msg = MESSAGES[locale] ?? az;
  const path = "/qalereya";
  const localized = locale === "az" ? path : `/${locale}${path}`;
  return {
    title: msg.gallery.seoTitle ?? msg.gallery.title,
    description: msg.gallery.seoDescription,
    alternates: {
      canonical: localized,
      languages: {
        az: path,
        en: "/en/qalereya",
        ru: "/ru/qalereya",
        "x-default": path,
      },
    },
    openGraph: {
      type: "website",
      siteName: "Yumaq",
      url: localized,
      title: msg.gallery.seoTitle ?? msg.gallery.title,
      description: msg.gallery.seoDescription,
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
      title: msg.gallery.title,
      description: msg.gallery.seoDescription,
    },
  };
}

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const msg = MESSAGES[locale] ?? az;

  const [items, settings] = await Promise.all([getGallery(), getSettings()]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="bg-brand-sand py-16">
          <div className="mx-auto max-w-[1200px] px-5">
            <Link
              href="/"
              className="text-sm font-semibold text-brand-navy/60 transition hover:text-brand-navy"
            >
              ‹ {msg.nav.home}
            </Link>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-brand-teal">
              {msg.gallery.eyebrow}
            </p>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-brand-navy sm:text-4xl">
              {msg.gallery.title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-brand-navy/60">
              {msg.gallery.subtext}
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="mx-auto max-w-[1200px] px-5">
            {items.length > 0 ? (
              <GalleryGrid items={items} />
            ) : (
              <p className="text-sm text-brand-navy/60">{msg.gallery.empty}</p>
            )}
          </div>
        </section>

        <CtaBand />
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
