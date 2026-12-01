"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { SocialLinks } from "@/components/social-links";
import { RESERVE_URL } from "@/lib/site";
import { XIDMETLER_NAV } from "@/lib/xidmetler-nav";

type NavItem = { href: string; key: string };

/** Mobil menyu — hamburger düyməsi ilə açılır, nav + dil + sosial ehtiva edir.
 *  Drawer document.body-ə portal olunur ki, header-dəki backdrop-blur
 *  position:fixed üçün containing block yaratmasın (mobil-də görünmə xətası). */
export function MobileMenu({ nav }: { nav: NavItem[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <>
      {/* Hamburger düyməsi */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={t("nav.menu")}
        aria-expanded={open}
        className="flex h-10 w-10 items-center justify-center rounded-lg text-white transition hover:bg-white/10"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
          {open ? (
            <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
          ) : (
            <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
          )}
        </svg>
      </button>

      {/* Drawer — body-yə portal */}
      {open &&
        mounted &&
        createPortal(
          <div className="fixed inset-0 z-[100] lg:hidden" role="dialog" aria-modal="true">
            <div className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
            <div className="absolute right-0 top-0 flex h-full w-[78%] max-w-sm flex-col overflow-y-auto bg-brand-navy px-6 py-6 shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="flex items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/yumaq-logo.png" alt="Yumaq" className="h-9 w-auto" width={253} height={96} />
                </span>
                <button
                  onClick={() => setOpen(false)}
                  aria-label={t("nav.close")}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <nav className="mt-8 space-y-1" aria-label={t("nav.home")}>
                {/* Xidmətlər — accordion (bütün dillərdə, linklər locale-prefixed) */}
                <div>
                  <div className="flex items-center justify-between rounded-lg px-3 py-3">
                    <Link
                      href="/xidmetler"
                      onClick={() => setOpen(false)}
                      className="text-base font-medium text-white/85 hover:text-white"
                    >
                      {t("nav.services")}
                    </Link>
                    <button
                      onClick={() => setServicesOpen((v) => !v)}
                      aria-expanded={servicesOpen}
                      aria-label={t("nav.services")}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 hover:bg-white/10"
                    >
                      <svg
                        viewBox="0 0 12 12"
                        className={`h-3 w-3 transition ${servicesOpen ? "rotate-180" : ""}`}
                        fill="currentColor"
                      >
                        <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                      </svg>
                    </button>
                  </div>
                  {servicesOpen && (
                    <div className="ml-3 space-y-1 border-l border-white/10 pl-3">
                      {XIDMETLER_NAV.map((group) => (
                        <div key={group.href} className="py-1">
                          <Link
                            href={group.href}
                            onClick={() => setOpen(false)}
                            className="block rounded-lg px-3 py-2 text-sm font-semibold text-brand-teal"
                          >
                            {t(group.labelKey)} ›
                          </Link>
                          <ul className="ml-3 space-y-0.5 border-l border-white/10 pl-3">
                            {group.services.map((s) => (
                              <li key={s.href}>
                                <Link
                                  href={s.href}
                                  onClick={() => setOpen(false)}
                                  className="block rounded-lg px-3 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-white"
                                >
                                  {t(s.labelKey)}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {nav.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-3 text-base font-medium text-white/85 transition hover:bg-white/10 hover:text-white"
                  >
                    {t(link.key)}
                  </Link>
                ))}
              </nav>

              <div className="mt-8 border-t border-white/10 pt-6">
                <p className="mb-3 text-xs uppercase tracking-wide text-white/50">{t("nav.language")}</p>
                <LocaleSwitcher />
              </div>

              <div className="mt-8">
                <p className="mb-3 text-xs uppercase tracking-wide text-white/50">{t("contact.follow")}</p>
                <SocialLinks />
              </div>

              <a
                href={RESERVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-brand-orange px-6 py-3 text-base font-semibold text-white"
              >
                {t("nav.book")} ›
              </a>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
