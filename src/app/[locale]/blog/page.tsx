import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getBlogPosts, getSettings } from "@/lib/data";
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
  return {
    title: msg.blog.seoTitle ?? msg.blog.title,
    description: msg.blog.seoDescription,
    // Blog yazıları hər dildə tərcüməlidir → canonical + hreflang 3 dildə.
    alternates: {
      canonical: locale === "az" ? "/blog" : `/${locale}/blog`,
      languages: { az: "/blog", en: "/en/blog", ru: "/ru/blog", "x-default": "/blog" },
    },
    openGraph: {
      type: "website",
      siteName: "Yumaq",
      url: locale === "az" ? "/blog" : `/${locale}/blog`,
      title: msg.blog.seoTitle ?? msg.blog.title,
      description: msg.blog.seoDescription,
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
      title: msg.blog.title,
      description: msg.blog.seoDescription,
    },
  };
}

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const msg = MESSAGES[locale] ?? az;

  const [posts, settings] = await Promise.all([getBlogPosts(locale), getSettings()]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-white">
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <p className="text-sm font-semibold text-brand-teal">{msg.blog.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-bold text-brand-navy">{msg.blog.title}</h1>
          <p className="mt-3 max-w-2xl text-slate-600">{msg.blog.subtext}</p>

          {posts.length === 0 ? (
            <p className="mt-12 text-center text-slate-400">{msg.blog.empty}</p>
          ) : (
            <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => (
                <Link
                  key={p.slug}
                  href={`/blog/${p.slug}`}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                >
                  {p.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.imageUrl}
                      alt={p.title}
                      className="aspect-[16/9] w-full object-cover transition group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex aspect-[16/9] w-full items-center justify-center bg-brand-mist text-4xl">🐾</div>
                  )}
                  <div className="p-5">
                    <time className="text-xs text-slate-400">
                      {new Date(p.publishedAt).toLocaleDateString(locale === "az" ? "az-AZ" : locale, {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </time>
                    <h2 className="mt-2 text-lg font-semibold text-brand-navy group-hover:text-brand-teal">
                      {p.title}
                    </h2>
                    {p.excerpt && <p className="mt-2 line-clamp-3 text-sm text-slate-600">{p.excerpt}</p>}
                    {p.author && <p className="mt-4 text-xs font-medium text-slate-500">— {p.author}</p>}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
