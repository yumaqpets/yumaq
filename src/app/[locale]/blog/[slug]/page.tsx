import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BlogMarkdown } from "@/components/blog-markdown";
import { RelatedServices } from "@/components/related-services";
import { getBlogPost, getSettings } from "@/lib/data";
import { BLOG_SLUGS } from "@/lib/blog-slugs";
import { site } from "@/lib/site";
import { articleSchema, faqPageSchema, jsonLd, urlOf } from "@/lib/schema";
import az from "@/messages/az.json";
import en from "@/messages/en.json";
import ru from "@/messages/ru.json";

const MESSAGES: Record<string, typeof az> = { az, en, ru };
// Müəllif — dilə uyğun (DB AZ saxlayır; EN/RU-da AZ mətn görünməsin)
const AUTHOR: Record<string, string> = { az: "Yumaq Komandası", en: "Yumaq Team", ru: "Команда Yumaq" };

export const instant = false;

export function generateStaticParams() {
  // Yalnız məlum slug-lar prerender edilsin; qalanları generateMetadata/notFound 404 verir.
  return BLOG_SLUGS.flatMap((slug) =>
    (["az", "en", "ru"] as const).map((locale) => ({ locale, slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getBlogPost(slug, locale);
  const msg = MESSAGES[locale] ?? az;
  const path = `/blog/${post?.slug ?? slug}`;
  if (!post) return { title: `${msg.blogNotFound} · Yumaq` };
  const imageUrl = post.imageUrl ?? "/images/og-cover.jpg";
  return {
    title: post.seoTitle ?? post.title,
    description: post.seoDescription ?? post.excerpt ?? `${post.title} — Yumaq`,
    alternates: {
      canonical: locale === "az" ? path : `/${locale}${path}`,
      languages: {
        az: path,
        en: `/en${path}`,
        ru: `/ru${path}`,
        "x-default": path,
      },
    },
    openGraph: {
      title: post.seoTitle ?? post.title,
      description: post.seoDescription ?? post.excerpt ?? undefined,
      type: "article",
      siteName: "Yumaq",
      url: locale === "az" ? path : `/${locale}${path}`,
      images: [imageUrl],
      publishedTime: post.publishedAt,
    },
    twitter: {
      card: "summary_large_image",
      title: post.seoTitle ?? post.title,
      description: post.seoDescription ?? post.excerpt ?? undefined,
      images: [imageUrl],
    },
  };
}

/** Məqalə content-dən FAQ bölməsini çıxarır: "### Sual" + növbəti abzas. Dilə uyğun sual başlığı. */
function parseFaqs(content: string, locale = "az") {
  const heads: Record<string, string> = {
    az: "## Tez-tez verilən suallar",
    en: "## Frequently asked questions",
    ru: "## Часто задаваемые вопросы",
  };
  const head = heads[locale] ?? heads.az;
  const idx = content.indexOf(head);
  const section = idx >= 0 ? content.slice(idx) : content;
  const faqs: { question: string; answer: string }[] = [];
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

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const msg = MESSAGES[locale] ?? az;

  const [post, settings] = await Promise.all([getBlogPost(slug, locale), getSettings()]);
  if (!post) notFound();

  const canonicalUrl = urlOf(`/${locale === "az" ? "" : `${locale}/`}blog/${post.slug}`);
  const faqs = parseFaqs(post.content, locale);
  const author = AUTHOR[locale] ?? AUTHOR.az;
  const schema = jsonLd(
    articleSchema({
      title: post.title,
      description: post.seoDescription ?? post.excerpt,
      url: canonicalUrl,
      image: `${site.url}/images/og-cover.jpg`,
      author,
      publishedAt: post.publishedAt,
      locale,
    }),
    faqPageSchema(canonicalUrl, faqs),
  );

  const date = new Date(post.publishedAt).toLocaleDateString(locale === "az" ? "az-AZ" : locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schema }}
        />
      )}
      <SiteHeader />
      <main className="flex-1 bg-white">
        <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <Link href="/blog" className="text-sm font-medium text-brand-teal hover:underline">
            ← {msg.blog.back}
          </Link>

          {post.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={post.imageUrl} alt={post.title} className="mt-8 aspect-[16/9] w-full rounded-2xl object-cover" />
          )}

          <p className="mt-8 text-sm font-semibold text-brand-teal">{msg.blog.eyebrow}</p>
          <h1 className="mt-2 text-3xl font-bold leading-tight text-brand-navy sm:text-4xl">{post.title}</h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
            <time dateTime={post.publishedAt}>{date}</time>
            {author && <span>— {author}</span>}
          </div>

          <div className="mt-8">
            <BlogMarkdown content={post.content} locale={locale} />
          </div>

          {/* Related services — məqalə mövzusuna uyğun xidmət bölməsi (Task 10) */}
          <RelatedServices slug={post.slug} locale={locale} />
        </article>
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
