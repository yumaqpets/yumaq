import { loadHomeSeoBlock } from "@/lib/home-seo-block";
import { BlogMarkdown } from "@/components/blog-markdown";

const ARIA_LABEL: Record<string, string> = {
  az: "Ev heyvanları üçün grooming haqqında",
  en: "About grooming for pets",
};

/** Ana səhifədə görünən SEO mətn bloku (AZ və EN).
 *  Markdown məzmunu eyni BlogMarkdown ilə render edilir — başlıqlar, linklər, siyahılar.
 *  Daxili linklər locale-aware Link ilə dilə uyğun prefikslənir (məzmun faylında prefikssiz yazılır). */
export function HomeSeoBlock({ locale = "az" }: { locale?: string }) {
  const block = loadHomeSeoBlock(locale);
  return (
    <section className="bg-brand-sand/40 py-16" aria-label={ARIA_LABEL[locale] ?? ARIA_LABEL.az}>
      <div className="mx-auto max-w-[1200px] px-5">
        {/* h1_suggestion-a uyğun görünən başlıq (H2 — hero-da 1 H1 saxlanır) */}
        <h2 className="text-3xl font-bold tracking-tight text-brand-navy">{block.h1Suggestion}</h2>
        <div className="mt-6 max-w-none">
          <BlogMarkdown content={block.body} locale={locale} />
        </div>
      </div>
    </section>
  );
}
