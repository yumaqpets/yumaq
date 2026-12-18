import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link } from "@/i18n/navigation";

/** Blog məqalə məzmununu markdown kimi render edir. Daxili /blog/... və /qalereya
 *  linkləri locale-aware Link-ə çevrilir. `localizeLinks=false` istifadə ediləndə
 *  daxili linklər olduğu kimi qalır (xidmət səhifələrində artıq /en, /ru prefekli olur). */
export function BlogMarkdown({
  content,
  locale,
  localizeLinks = true,
}: {
  content: string;
  locale: string;
  localizeLinks?: boolean;
}) {
  return (
    <div className="prose prose-slate max-w-none prose-headings:text-brand-navy prose-a:text-brand-teal prose-a:no-underline hover:prose-a:underline prose-strong:text-brand-navy">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => {
            // Daxili nisbi linklər → locale-aware Link (yalnız lokalizasiya açıq olduqda)
            if (localizeLinks && href?.startsWith("/")) {
              // Kontentdə artıq /en və ya /ru prefiksi varsa, çıxar ki, Link ikiqat əlavə etməsin
              const bare = href.replace(/^\/(en|ru)(?=\/|$|[?#])/, "") || "/";
              return (
                <Link
                  href={bare as Parameters<typeof Link>[0]["href"]}
                  locale={locale as Parameters<typeof Link>[0]["locale"]}
                  className="font-semibold underline underline-offset-2"
                >
                  {children}
                </Link>
              );
            }
            // Xarici linklər (rezerv, sosial) — yeni tabda, noopener ilə
            const external = href?.startsWith("http") || href?.startsWith("//");
            return (
              <a
                href={href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {children}
              </a>
            );
          },
          table: ({ children }) => (
            <table className="my-5 w-full border-collapse text-sm">{children}</table>
          ),
          th: ({ children }) => (
            <th className="border border-slate-300 bg-slate-100 px-3 py-2 text-left font-semibold text-brand-navy">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-slate-200 px-3 py-2 text-slate-700">{children}</td>
          ),
          h2: ({ children }) => (
            <h2 className="mt-10 mb-4 text-2xl font-bold text-brand-navy">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-8 mb-3 text-xl font-semibold text-brand-navy">{children}</h3>
          ),
          ul: ({ children }) => <ul className="my-4 list-disc space-y-2 pl-5 text-slate-700">{children}</ul>,
          ol: ({ children }) => <ol className="my-4 list-decimal space-y-2 pl-5 text-slate-700">{children}</ol>,
          blockquote: ({ children }) => (
            <blockquote className="my-5 border-l-4 border-brand-teal bg-brand-mist/50 px-5 py-3 text-slate-700">
              {children}
            </blockquote>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}