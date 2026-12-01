import * as fs from "fs";
import * as path from "path";
import { XIDMETLER_PATHS } from "./sitemap-paths";

/**
 * Xidmətlər bölməsi üçün content-kölgəli data mənbəyi.
 *
 * Məzmun markdown fayllarından oxunur:
 *  - AZ: `src/content/xidmetler/*.md`
 *  - EN: `src/content/xidmetler/en/*.md`
 *  - RU: `src/content/xidmetler/ru/*.md`
 * Hər faylın YAML front matter-i: url, lang, title, meta_description, h1,
 * alternates (az/en/ru), breadcrumb. Hər üç dil indexable'dir (noindex yoxdur).
 *
 * Kök səhifələr (/, /qalereya, /blog, blog posts) ayrı mexanizmlə işləyir.
 */

const DIR = path.join(process.cwd(), "src/content/xidmetler");

export type XidmetlerPageType = "hub" | "category" | "service";

export type XidmetlerPage = {
  /** Ayırd-edən yol kök (məs. "xidmetler", "it-grooming", "yuma-ve-fircalama"). */
  slug: string;
  /** Yol: "/xidmetler", "/xidmetler/it-grooming", ... (locale prefixesiz). */
  path: string;
  lang: string;
  /** <title> dəyəri (front matter `title`). */
  title: string;
  metaDescription: string;
  /** Görünən H1. */
  h1: string;
  /** Görünən + JSON-LD breadcrumb labels (dilə uyğun, front matter-dan). */
  breadcrumb: string[];
  pageType: XidmetlerPageType;
  /** Schema tipləri (Service/CollectionPage + FAQPage + BreadcrumbList). */
  schemas: string[];
  content: string;
  translated: boolean;
};

/** Front matter YAML-ı minimal parse edir (sadə açar: dəyər / siyahı / inline object). */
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
      attrs[key] = v.slice(1, -1).split(",").map((s) => s.trim().replace(/^["']|["']$/g, ""));
    } else if (v.startsWith('"') && v.endsWith('"')) {
      attrs[key] = v.slice(1, -1);
    } else {
      attrs[key] = v;
    }
  }
  return { attrs, body };
}

function slugify(name: string): string {
  return name.replace(/\.md$/, "");
}

/** Bir markdown faylını XidmetlerPage-ə çevirir. */
export function loadXidmetlerPage(
  file: string,
  translated = true,
  knownPath?: string,
): XidmetlerPage {
  const raw = fs.readFileSync(path.join(DIR, file), "utf-8");
  const { attrs, body } = parseFrontMatter(raw);
  const slug = (attrs.slug as string) ?? slugify(file);

  // pathUrl: əgər çağıran verdisə onu istifadə et; yoxsa front matter `url`-dən çıxar.
  let pathUrl: string;
  if (knownPath) {
    pathUrl = knownPath;
  } else if (typeof attrs.url === "string" && attrs.url.includes("yumaqpets.az")) {
    const u = new URL(attrs.url);
    // /en/... və /ru/... prefiksini qır
    pathUrl = u.pathname.replace(/^\/(en|ru)\//, "/").replace(/^\/(en|ru)$/, "/xidmetler");
  } else {
    pathUrl = `/xidmetler/${slug}`;
  }

  let pageType: XidmetlerPageType;
  const segs = pathUrl.split("/").filter(Boolean); // ["xidmetler"] | ["xidmetler","it-grooming"] | ["xidmetler","it-grooming","tam-grooming"]
  if (segs.length === 1) pageType = "hub";
  else if (segs.length === 2) pageType = "category";
  else pageType = "service";

  const frontSchemas = (attrs.schema as string[]) ?? [];
  const breadcrumb = (attrs.breadcrumb as string[]) ?? ["Home"];

  return {
    slug,
    path: pathUrl,
    lang: (attrs.lang as string) ?? "az",
    title: (attrs.title as string) ?? (attrs.h1 as string) ?? "Services | Yumaq",
    metaDescription:
      (attrs.meta_description as string) ??
      "Dog and cat grooming services in Baku. Certified groomers, online booking.",
    h1: (attrs.h1 as string) ?? (attrs.title as string) ?? "Services",
    breadcrumb,
    pageType,
    schemas: frontSchemas,
    content: body.trim(),
    translated,
  };
}

// Fayl adı xəritəsi (AZ yolları → fayl adı). EN/RU üçün eyni fayl adları
// alt qovluqda saxlanılır (yalnız kateqoriya faylı "-category" ilə, aşağıya bax).
const FILE_MAP: Record<string, string> = {
  "/xidmetler": "00-xidmetler-hub.md",
  "/xidmetler/it-grooming": "01-it-grooming-category.md",
  "/xidmetler/pisik-grooming": "02-pisik-grooming-category.md",
  "/xidmetler/it-grooming/yuma-ve-fircalama": "it-yuma-ve-fircalama.md",
  "/xidmetler/it-grooming/tam-grooming": "it-tam-grooming.md",
  "/xidmetler/it-grooming/sac-kesimi": "it-sac-kesimi.md",
  "/xidmetler/it-grooming/dirnaq-kesimi": "it-dirnaq-kesimi.md",
  "/xidmetler/it-grooming/qulaq-temizlenmesi": "it-qulaq-temizlenmesi.md",
  "/xidmetler/it-grooming/ilk-baxim": "it-ilk-baxim.md",
  "/xidmetler/pisik-grooming/yuma-ve-fircalama": "pisik-yuma-ve-fircalama.md",
  "/xidmetler/pisik-grooming/tam-grooming": "pisik-tam-grooming.md",
  "/xidmetler/pisik-grooming/sac-kesimi": "pisik-sac-kesimi.md",
  "/xidmetler/pisik-grooming/dirnaq-kesimi": "pisik-dirnaq-kesimi.md",
  "/xidmetler/pisik-grooming/qulaq-temizlenmesi": "pisik-qulaq-temizlenmesi.md",
  "/xidmetler/pisik-grooming/ilk-baxim": "pisik-ilk-baxim.md",
};

// AZ kateqoriya fayl adları (EN/RU-da "-category", AZ-da "-kateqoriya").
const AZ_CATEGORY_MAP: Record<string, string> = {
  "/xidmetler/it-grooming": "01-it-grooming-kateqoriya.md",
  "/xidmetler/pisik-grooming": "02-pisik-grooming-kateqoriya.md",
};

/** Bütün 15 yol — sitemap-paths (Edge-safe) mənbədən. */
export { XIDMETLER_PATHS } from "./sitemap-paths";

/** Müəyyən bir xidmət səhifəsini dilə görə qaytarır (yoxdursa null). */
export function getXidmetlerPage(pathUrl: string, locale = "az"): XidmetlerPage | null {
  const file = FILE_MAP[pathUrl];
  if (!file) return null;
  if (locale === "az") {
    const azFile = AZ_CATEGORY_MAP[pathUrl] ?? file;
    return loadXidmetlerPage(azFile, /* translated */ true, pathUrl);
  }
  // EN/RU: alt qovluqdan eyni fayl adı
  const subDir = path.join(DIR, locale === "en" ? "en" : "ru");
  const fq = path.join(subDir, file);
  if (!fs.existsSync(fq)) return null;
  return loadXidmetlerPage(`${locale === "en" ? "en" : "ru"}/${file}`, true, pathUrl);
}

/** Bütün 15 səhifəni verilən dildə qaytarır (sitemap üçün). */
export function getAllXidmetlerPages(locale = "az"): XidmetlerPage[] {
  return XIDMETLER_PATHS.map((p) => getXidmetlerPage(p, locale)).filter(
    (p): p is XidmetlerPage => !!p,
  );
}
