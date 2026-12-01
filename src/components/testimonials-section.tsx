"use client";

import Script from "next/script";
import { useTranslations } from "next-intl";

/**
 * Google My Business rəyləri — Elfsight widgetı.
 * Rəylər Google-dan real vaxtda, sahibin Google hesabındakı real rəylərdən çəkilir.
 */
export function TestimonialsSection() {
  const t = useTranslations();

  return (
    <section id="reyler" className="bg-brand-mist py-20">
      <div className="mx-auto max-w-[1200px] px-5">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-teal">
            {t("reviews.eyebrow")}
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-brand-navy sm:text-4xl">
            {t("reviews.title")}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-brand-navy/60">
            {t("reviews.subtext")}
          </p>
          <a
            href="https://www.google.com/search?q=Yumaq+Grooming+Center"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block text-sm font-semibold text-brand-orange transition hover:underline"
          >
            {t("reviews.leaveReview")} ›
          </a>
        </div>

        <div className="mt-12">
          {/* Elfsight Google Reviews — real Google rəyləri */}
          <div
            className="elfsight-app-ee3c6ffe-6548-45da-a5f1-f613caa0642d"
            data-elfsight-app-lazy
          />
          <Script
            src="https://elfsightcdn.com/platform.js"
            strategy="afterInteractive"
          />
        </div>
      </div>
    </section>
  );
}
