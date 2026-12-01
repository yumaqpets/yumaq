import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BlogMarkdown } from "@/components/blog-markdown";
import { Link } from "@/i18n/navigation";
import { RESERVE_URL } from "@/lib/site";
import type { XidmetlerPage } from "@/lib/xidmetler";

type Crumb = { name: string; path: string };

/** Markdown content-in başındakı "# H1" sətrini kəsir (səhifə başlığı ilə dublikat olmasın). */
function dropLeadingH1(content: string): string {
  const trimmed = content.trimStart();
  const m = trimmed.match(/^#\s[^\n]+\n+/);
  return m ? trimmed.slice(m[0].length) : trimmed;
}

const CTA: Record<string, { title: string; cta: string; back: string }> = {
  az: { title: "Hazır baxım etdirməyə?", cta: "Onlayn rezerv et ›", back: "Xidmətlər" },
  en: { title: "Ready to treat your pet?", cta: "Book online ›", back: "Services" },
  ru: { title: "Готовы порадовать питомца?", cta: "Записаться онлайн ›", back: "Услуги" },
};

/** Xidmət səhifəsinin mətnlərini dilə uyğun render edir (breadcrumbs + markdown + CTA). */
export async function XidmetlerShell({
  page,
  crumbs,
  settings,
  locale,
}: {
  page: XidmetlerPage;
  crumbs: Crumb[];
  settings: Record<string, string>;
  locale: string;
}) {
  const t = CTA[locale] ?? CTA.az;
  const parentHref = locale === "az" ? "/xidmetler" : `/${locale}/xidmetler`;

  return (
    <>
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
                    <Link href={c.path as any} className="hover:text-brand-teal hover:underline">
                      {c.name}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>

          <Link href={parentHref} className="text-sm font-medium text-brand-teal hover:underline">
            ← {t.back}
          </Link>

          <h1 className="mt-6 text-3xl font-bold leading-tight text-brand-navy sm:text-4xl">
            {page.h1}
          </h1>

          <div className="mt-8">
            {/* Markdown-da təkrarlanan ilk H1-i kəsirik; xidmət linkləri artıq locale-prefeklidir */}
            <BlogMarkdown content={dropLeadingH1(page.content)} locale={locale} localizeLinks={false} />
          </div>

          <div className="mt-12 rounded-3xl bg-brand-mist/50 p-7 text-center">
            <p className="text-lg font-semibold text-brand-navy">{t.title}</p>
            <a
              href={RESERVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center justify-center rounded-full bg-brand-orange px-6 py-3 text-base font-semibold text-white transition hover:brightness-105"
            >
              {t.cta}
            </a>
          </div>
        </article>
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
