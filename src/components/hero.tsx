import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ReserveButton } from "@/components/reserve-button";

export async function Hero() {
  const t = await getTranslations();

  return (
    <section className="relative overflow-hidden bg-brand-navy text-white">
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-teal/40 bg-brand-teal/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-brand-teal">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-teal" />
            {t("hero.badge")}
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            {t("hero.titlePart1")}{" "}
            <span className="text-brand-teal">{t("hero.titleAccent")}</span>{" "}
            {t("hero.titlePart2")}
          </h1>

          <p className="mt-6 max-w-lg text-base leading-relaxed text-white/70 sm:text-lg">
            {t("hero.subtext")}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <ReserveButton variant="hero" />
            <Link
              href="#xidmetler"
              className="rounded-full border border-white/25 px-6 py-3 text-base font-semibold text-white transition hover:bg-white/10"
            >
              {t("hero.viewServices")}
            </Link>
          </div>

          <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-white/10 pt-6">
            <div>
              <dt className="text-xs uppercase tracking-wide text-white/50">{t("hero.clientsLabel")}</dt>
              <dd className="mt-1 text-2xl font-bold">{t("hero.clientsValue")}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-white/50">{t("hero.ratingLabel")}</dt>
              <dd className="mt-1 text-2xl font-bold">{t("hero.ratingValue")}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-white/50">{t("hero.expLabel")}</dt>
              <dd className="mt-1 text-2xl font-bold">{t("hero.expValue")}</dd>
            </div>
          </dl>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero-cat-dog.jpg"
              alt={t("hero.badge")}
              className="aspect-[3/2] w-full object-cover"
              width={735}
              height={490}
            />
          </div>
          <div className="absolute -bottom-5 -left-5 rounded-2xl bg-white px-5 py-3 text-brand-navy shadow-lg">
            <p className="text-xs font-medium uppercase tracking-wide text-brand-navy/60">
              {t("stats.certified")}
            </p>
            <p className="text-base font-bold">{t("stats.groomers")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
