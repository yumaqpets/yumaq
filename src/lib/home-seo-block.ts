import fs from "fs";
import path from "path";

/** SEO mətn blokunun göstərildiyi dillər. Yeni dil əlavə etmək üçün həmin dil üçün
 *  məzmun faylı yaradın (aşağıya bax) və dili bu siyahıya əlavə edin. */
export const HOME_SEO_BLOCK_LOCALES = ["az", "en"] as const;

const FILES: Record<(typeof HOME_SEO_BLOCK_LOCALES)[number], string> = {
  az: "src/content/pages/00-ana-seyfe-seo-bloku.md",
  en: "src/content/pages/00-home-seo-block.en.md",
};

export function hasHomeSeoBlock(locale: string): boolean {
  return (HOME_SEO_BLOCK_LOCALES as readonly string[]).includes(locale);
}

/** Ana səhifədəki görünən SEO mətn bloku (AZ və EN).
 *  Mətn `src/content/pages/` altındakı dil faylından oxunur: title/meta_description
 *  (yalnız AZ faylında) homepage metadata-sinə, h1_suggestion isə təlimat kimi H2 olaraq işlənir
 *  (hero-da 1 H1 var). */
export function loadHomeSeoBlock(locale: string = "az"): { title: string; metaDescription: string; h1Suggestion: string; body: string } {
  const rel = FILES[(hasHomeSeoBlock(locale) ? locale : "az") as keyof typeof FILES];
  const file = path.join(process.cwd(), rel);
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
