import type { MetadataRoute } from "next";
import { BLOG_SLUGS, BLOG_LASTMOD } from "../lib/blog-slugs";
import { XIDMETLER_PATHS } from "../lib/xidmetler";

const base = process.env.NEXT_PUBLIC_APP_URL || "https://yumaqpets.az";
const locales = ["az", "en", "ru"] as const;
type Locale = (typeof locales)[number];

/** Default dil (az) üçün /, digər dillər üçün /<locale>/ şəklində — kök "/" üçün /en, /ru (slashsız). */
function localizedPath(path: string, locale: Locale) {
  if (locale === "az") return path;
  const stripped = path === "/" ? "" : path;
  return `/${locale}${stripped}`;
}

// Xidmətlər bölməsinin EN/RU versiyaları 2026-11-24-də dərc edildi.
const SERVICES_LASTMOD = "2026-11-24";
const BLOG_LIST_LASTMOD = "2026-12-05";
// "Haqqımızda" səhifəsi 3 dildə 2026-12-07-də dərc edildi.
const ABOUT_LASTMOD = "2026-12-07";

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  const addLocale = (path: string, lastmod: string) => {
    for (const locale of [...locales] as Locale[]) {
      entries.push({
        url: `${base}${localizedPath(path, locale)}`,
        lastModified: lastmod,
        alternates: {
          languages: Object.fromEntries([
            ...([...locales] as Locale[]).map((l) => [
              l,
              `${base}${localizedPath(path, l)}`,
            ]),
            ["x-default", `${base}${localizedPath(path, "az")}`],
          ]),
        },
      });
    }
  };

  // Əsas səhifələr
  addLocale("/", BLOG_LIST_LASTMOD);
  addLocale("/qalereya", BLOG_LIST_LASTMOD);

  // Haqqımızda — 3 dil (xhtml:link alternates + real lastmod)
  addLocale("/haqqimizda", ABOUT_LASTMOD);

  // Blog siyahı + hər məqalə — hər məqalənin real lastmod-u
  addLocale("/blog", BLOG_LIST_LASTMOD);
  for (const slug of BLOG_SLUGS) {
    addLocale(`/blog/${slug}`, BLOG_LASTMOD[slug] ?? BLOG_LIST_LASTMOD);
  }

  // Xidmətlər bölməsi — 15 yol × 3 dil
  for (const p of XIDMETLER_PATHS) {
    addLocale(p, SERVICES_LASTMOD);
  }

  return entries;
}
