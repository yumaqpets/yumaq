import { NAV_LINKS, site } from "@/lib/site";
import { ReserveButton } from "@/components/reserve-button";

/**
 * Sayt başlığı (naviqasiya).
 *
 * TODO(təsdiq): naviqasiya etiketləri Figma-dan dəqiq oxunmadı — hazırda ilkin
 * dizaynın etiketləri istifadə olunur. Təsdiqdən sonra `NAV_LINKS`-i yenilə.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-brand-navy/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-[1200px] items-center justify-between gap-6 px-5">
        <a href="/" className="text-2xl font-bold tracking-tight text-white">
          {site.brand.slice(0, -1)}
          <span className="text-brand-teal">.</span>
        </a>

        <nav aria-label="Əsas naviqasiya" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-sm font-medium text-white/75 transition hover:text-white"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <ReserveButton variant="nav" label="Rezerv Et" />
      </div>
    </header>
  );
}
