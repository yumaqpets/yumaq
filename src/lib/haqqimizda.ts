import * as fs from "fs";
import * as path from "path";

/**
 * "Haqqımızda" səhifəsi üçün content-loader (3 dil).
 *
 * Məzmun `src/content/pages/haqqimizda.{az,en,ru}.md` fayllarından oxunur.
 * Front matter: title -> <title>, meta_description, h1 -> görünən H1,
 * alternates (az/en/ru), breadcrumb (görünən + JSON-LD).
 * Body-dəki ilk "# H1" sətri səhifənin öz H1-i ilə dublikat olmasın deyə
 * render zamanı kəsilir (xidmət səhifələrindəki kimi).
 */

const DIR = path.join(process.cwd(), "src/content/pages");

export type AboutPage = {
  slug: string;
  lang: string;
  title: string;
  metaDescription: string;
  h1: string;
  breadcrumb: string[];
  content: string;
};

function parseFrontMatter(raw: string): { attrs: Record<string, unknown>; body: string } {
  if (!raw.startsWith("---\n")) return { attrs: {}, body: raw };
  const end = raw.indexOf("\n---", 4);
  if (end < 0) return { attrs: {}, body: raw };
  const fm = raw.slice(4, end);
  const body = raw.slice(end + 4).replace(/^\n+/, "");
  const attrs: Record<string, unknown> = {};
  for (const line of fm.split("\n")) {
    const m = line.match(/^(\S+):\s*(.*)$/);
    if (!m) continue;
    const [, key, val] = m;
    const v = val.trim();
    if (v.startsWith("[") && v.endsWith("]")) {
      attrs[key] = v
        .slice(1, -1)
        .split(",")
        .map((s) => s.trim().replace(/^["']|["']$/g, ""));
    } else if (v.startsWith('"') && v.endsWith('"')) {
      attrs[key] = v.slice(1, -1);
    } else {
      attrs[key] = v;
    }
  }
  return { attrs, body };
}

/** Müəyyən bir dildə haqqımızda səhifəsini qaytarır (fayl yoxdursa null). */
export function getAboutPage(locale: string = "az"): AboutPage | null {
  const file = path.join(DIR, `haqqimizda.${locale}.md`);
  if (!fs.existsSync(file)) return null;
  const raw = fs.readFileSync(file, "utf-8");
  const { attrs, body } = parseFrontMatter(raw);
  return {
    slug: (attrs.slug as string) ?? "haqqimizda",
    lang: (attrs.lang as string) ?? locale,
    title: (attrs.title as string) ?? "Haqqımızda | Yumaq",
    metaDescription:
      (attrs.meta_description as string) ??
      "Bakıda it və pişik grooming salonu — Yumaq Grooming Center haqqında.",
    h1: (attrs.h1 as string) ?? "Haqqımızda",
    breadcrumb: (attrs.breadcrumb as string[]) ?? ["Ana səhifə", "Haqqımızda"],
    content: body.trim(),
  };
}

/** Markdown content-in başındakı "# H1" sətrini kəsir (səhifə özü H1 göstərir). */
export function dropAboutLeadingH1(content: string): string {
  const trimmed = content.trimStart();
  const m = trimmed.match(/^#\s[^\n]+\n+/);
  return m ? trimmed.slice(m[0].length) : trimmed;
}
