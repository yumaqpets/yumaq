import fs from "fs";
import path from "path";

/** Ana səhifədəki görünən SEO mətn bloku (yalnız AZ — EN/RU tərcüməsi yoxdur).
 *  Mətn `src/content/pages/00-ana-seyfe-seo-bloku.md`-dən oxunur: title/meta_description
 *  homepage metadata-sinə, h1_suggestion isə təlimat kimi H2 olaraq işlənir (hero-da 1 H1 var). */
export function loadHomeSeoBlock(): { title: string; metaDescription: string; h1Suggestion: string; body: string } {
  const file = path.join(process.cwd(), "src/content/pages/00-ana-seyfe-seo-bloku.md");
  const raw = fs.readFileSync(file, "utf-8");
  const fmEnd = raw.indexOf("\n---", 4);
  const fm = raw.slice(4, fmEnd);
  const body = raw.slice(fmEnd + 4).replace(/^\n+/, "");
  const get = (k: string) => {
    const m = fm.match(new RegExp(`^${k}:\\s*"([^"]*)"`, "m")) ?? fm.match(new RegExp(`^${k}:\\s*(.*)$`, "m"));
    return m ? (m[1] ?? "").trim() : "";
  };
  return {
    title: get("title"),
    metaDescription: get("meta_description"),
    h1Suggestion: get("h1_suggestion"),
    body: body.trim(),
  };
}
