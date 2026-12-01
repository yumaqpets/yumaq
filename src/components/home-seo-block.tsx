import { loadHomeSeoBlock } from "@/lib/home-seo-block";
import { BlogMarkdown } from "@/components/blog-markdown";

/** Ana səhifədə görünən SEO mətn bloku (yalnız AZ).
 *  Markdown məzmunu eyni BlogMarkdown ilə render edilir — başlıqlar, linklər, siyahılar. */
export function HomeSeoBlock() {
  const block = loadHomeSeoBlock();
  return (
    <section className="bg-brand-sand/40 py-16" aria-label="Ev heyvanları üçün grooming haqqında">
      <div className="mx-auto max-w-[1200px] px-5">
        {/* h1_suggestion-a uyğun görünən başlıq (H2 — hero-da 1 H1 saxlanır) */}
        <h2 className="text-3xl font-bold tracking-tight text-brand-navy">{block.h1Suggestion}</h2>
        <div className="mt-6 max-w-none">
          <BlogMarkdown content={block.body} locale="az" />
        </div>
      </div>
    </section>
  );
}
