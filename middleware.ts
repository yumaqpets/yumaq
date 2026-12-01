import { NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./src/i18n/routing";
import { BLOG_SLUGS } from "./src/lib/sitemap-paths";
import { XIDMETLER_PATHS } from "./src/lib/sitemap-paths";

// Ana dil middleware-i
const intlMiddleware = createMiddleware(routing);

const LOCALES = ["az", "en", "ru"];

/** Locale prefix-siz iş yolu (as-needed: / → path, /en/x → x). /az da aşkar verilə bilər. */
function stripLocale(pathname: string): { path: string; locale: string } {
  const seg = pathname.split("/")[1] ?? "";
  if (seg === "en" || seg === "ru" || seg === "az") {
    return { path: pathname.slice(seg.length + 1) || "/", locale: seg };
  }
  return { path: pathname, locale: "az" };
}

const BLOG_SET: Set<string> = new Set<string>(BLOG_SLUGS as readonly string[]);

/** Məlum blog slug və ya xidmət yoludurmu? (404 üçün az + lokal prefiks nəzərə alınır) */
function isKnownRoute(path: string): boolean {
  // Blog yazıları
  const blogMatch = path.match(/^\/blog\/([^/]+)$/);
  if (blogMatch) return BLOG_SET.has(blogMatch[1]);
  // Xidmətlər bölməsi (15 tam yol)
  if (path.startsWith("/xidmetler")) return XIDMETLER_PATHS.includes(path);
  return true; // digərləri normal keçir
}

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const { path, locale } = stripLocale(pathname);

  // Task 11: Trailing-slash URL-ləri canonical no-slash URL-ə 301 (yolu qoruyur).
  // sitemap.xml/robots.txt kimi səhifələri və kök "/"-ı istisna edir.
  // ƏVVƏLCƏ redirect — yoxsa /xidmetler/ yolu məlum sayılmaz və 404 verər.
  if (
    pathname !== "/" &&
    pathname.endsWith("/") &&
    !/\.(xml|txt|ico|png|jpg|jpeg|webp|svg)$/i.test(pathname)
  ) {
    const target = req.nextUrl.clone();
    target.pathname = pathname.replace(/\/+$/, "") || "/";
    return NextResponse.redirect(target, 301);
  }

  // CİDDİ 404: məlum olmayan blog slug / xidmət yolu → HTTP 404.
  // (cacheComponents rejimində notFound() 200 error-shell qaytarır,
  //  ona görə real 404 üçün burada yoxlayırıq.)
  if (!isKnownRoute(path)) {
    return new NextResponse(null, { status: 404 });
  }

  // True locale: pathname-dən çıxarırıq (as-needed: / → az, /en, /ru)
  // x-locale request header əlavə edib next-intl middleware-ə ötürürük.
  const headers = new Headers(req.headers);
  headers.set("x-resolved-locale", locale);
  const next = new NextRequest(req, { headers });
  return intlMiddleware(next);
}

export const config = {
  // Admin və API-ləri, həmçinin dot-file-ları (sitemap.xml, robots.txt)
  // dil middleware-dən kənarda saxlayırıq.
  matcher: ["/", "/(az|en|ru)/:path*", "/((?!api|admin|_next|.*\\..*).*)"],
};
