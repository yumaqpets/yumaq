import { site } from "@/lib/site";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ReserveButton } from "@/components/reserve-button";
import { SocialLinks } from "@/components/social-links";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { MobileMenu } from "@/components/mobile-menu";
import { ServicesDropdown } from "@/components/services-dropdown";

export async function SiteHeader() {
  const t = await getTranslations();
  const locale = await getLocale();
  const nav = [
    { href: "/#nece-isleyir", key: "nav.how" },
    { href: "/#qalereya", key: "nav.gallery" },
    { href: "/#reyler", key: "nav.reviews" },
    { href: "/blog", key: "nav.blog" },
    { href: "/#elaqe", key: "nav.contact" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-brand-navy/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-[1200px] items-center justify-between gap-6 px-5">
        <div className="flex items-center gap-6">
          <a href="/" className="flex items-center" aria-label={site.name}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/yumaq-logo.png"
              alt={`${site.name}`}
              className="h-12 w-auto"
              width={253}
              height={96}
            />
          </a>
          <SocialLinks className="hidden md:flex" />
        </div>

        <div className="flex items-center gap-4">
          <nav aria-label={t("nav.home")} className="hidden lg:block">
            <ul className="flex items-center gap-6">
              <ServicesDropdown label={t("nav.services")} locale={locale} />
              {nav.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-white/75 transition hover:text-white"
                  >
                    {t(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <LocaleSwitcher className="hidden md:flex" />
          <ReserveButton variant="nav" className="hidden sm:inline-flex" />
          <div className="lg:hidden"><MobileMenu nav={nav} /></div>
        </div>
      </div>
    </header>
  );
}
