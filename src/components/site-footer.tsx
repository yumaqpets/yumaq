import { site } from "@/lib/site";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ReserveButton } from "@/components/reserve-button";
import { ContactForm } from "@/components/contact-form";
import { SocialLinks } from "@/components/social-links";
import { XIDMETLER_NAV } from "@/lib/xidmetler-nav";

export async function SiteFooter({ settings }: { settings: Record<string, string> }) {
  const t = await getTranslations();
  const nav = [
    { href: "/haqqimizda", key: "nav.about" },
    { href: "/#nece-isleyir", key: "nav.how" },
    { href: "/#qalereya", key: "nav.gallery" },
    { href: "/#reyler", key: "nav.reviews" },
    { href: "/blog", key: "nav.blog" },
    { href: "/#elaqe", key: "nav.contact" },
  ];

  return (
    <footer id="elaqe" className="bg-brand-navy text-white">
      <div className="mx-auto max-w-[1200px] px-5 py-20">
        <div className="grid gap-14 lg:grid-cols-2">
          <div>
            {/* Xidmətlər linkləri — 3 dildə (next-intl Link özü prefiks əlavə edir) */}
            <div className="mb-12 grid grid-cols-2 gap-8">
              {XIDMETLER_NAV.map((group) => (
                <div key={group.href}>
                  <Link
                    href={group.href}
                    className="text-sm font-bold uppercase tracking-wide text-brand-teal hover:underline"
                  >
                    {t(group.labelKey)}
                  </Link>
                  <ul className="mt-4 space-y-2.5">
                    {group.services.map((s) => (
                      <li key={s.href}>
                        <Link href={s.href} className="text-sm text-white/70 transition hover:text-white">
                          {t(s.labelKey)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-teal">
              {t("contact.eyebrow")}
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              {t("contact.title")}
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-white/70">
              {t("contact.subtext")}
            </p>

            <dl className="mt-10 grid gap-6 sm:grid-cols-2">
              {settings.address && (
                <div>
                  <dt className="text-xs uppercase tracking-wide text-white/50">Ünvan / Address</dt>
                  <dd className="mt-1 text-sm text-white/85">{settings.address}</dd>
                </div>
              )}
              {settings.phone && (
                <div>
                  <dt className="text-xs uppercase tracking-wide text-white/50">Telefon / Phone</dt>
                  <dd className="mt-1 text-sm text-white/85">
                    <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="hover:underline">
                      {settings.phone}
                    </a>
                  </dd>
                </div>
              )}
              {settings.email && (
                <div>
                  <dt className="text-xs uppercase tracking-wide text-white/50">E-poçt / Email</dt>
                  <dd className="mt-1 text-sm text-white/85">
                    <a href={`mailto:${settings.email}`} className="hover:underline">
                      {settings.email}
                    </a>
                  </dd>
                </div>
              )}
              {settings.hours && (
                <div>
                  <dt className="text-xs uppercase tracking-wide text-white/50">İş saatları / Hours</dt>
                  <dd className="mt-1 text-sm text-white/85">{settings.hours}</dd>
                </div>
              )}
            </dl>

            <div className="mt-10">
              <ReserveButton variant="band" />
            </div>

            <div className="mt-8">
              <p className="text-xs uppercase tracking-wide text-white/50">{t("contact.follow")}</p>
              <SocialLinks className="mt-3" />
            </div>
          </div>

          <div className="rounded-3xl bg-white p-7">
            <ContactForm />
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-6 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="flex items-center" aria-label={site.name}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/yumaq-logo.png"
              alt={`${site.name}`}
              className="h-10 w-auto"
              width={253}
              height={96}
            />
          </Link>
          <ul className="flex flex-wrap items-center gap-6">
            {nav.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-white/60 transition hover:text-white">
                  {t(link.key)}
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-xs text-white/45">
            © {new Date().getFullYear()} {site.name}. {t("footer.allRights")}
          </p>
        </div>
      </div>
    </footer>
  );
}
