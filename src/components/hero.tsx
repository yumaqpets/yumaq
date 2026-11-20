import { ReserveButton } from "@/components/reserve-button";

/**
 * Hero bölməsi.
 *
 * TODO(təsdiq): başlıq və mətn ilkin dizayndan götürülüb — final Figma-da
 * dəqiq mətni təsdiqlə (Figma faylı yalnız baxış rejimindədir, sətir-sətir
 * oxumaq mümkün olmadı).
 */
export function Hero() {
  return (
    <section className="relative overflow-hidden bg-brand-navy text-white">
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-teal/40 bg-brand-teal/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-brand-teal">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-teal" />
            Yeni müştərilər qəbul edilir
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Ev heyvanınız <span className="text-brand-teal">ən yaxşı baxımı</span> haqq edir.
          </h1>

          <p className="mt-6 max-w-lg text-base leading-relaxed text-white/70 sm:text-lg">
            Bakının ürəyində, ev heyvanlarınız üçün sakit və sevgi dolu qrumer salonu. Yuma,
            kəsim, darama və tam baxım — hər biri sertifikatlı mütəxəssislər tərəfindən.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <ReserveButton variant="hero" label="Rezerv Et" />
            <a
              href="#xidmetler"
              className="rounded-full border border-white/25 px-6 py-3 text-base font-semibold text-white transition hover:bg-white/10"
            >
              Xidmətlərə bax
            </a>
          </div>

          <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-white/10 pt-6">
            <div>
              <dt className="text-xs uppercase tracking-wide text-white/50">Müştəri</dt>
              <dd className="mt-1 text-2xl font-bold">1 200+</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-white/50">Reytinq</dt>
              <dd className="mt-1 text-2xl font-bold">4.9/5</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-white/50">Təcrübə</dt>
              <dd className="mt-1 text-2xl font-bold">6 il</dd>
            </div>
          </dl>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/5">
            {/* TODO: hero foto yoxdur — Figma-dan ixrac edilməlidir */}
            <div className="flex aspect-[4/5] w-full items-center justify-center bg-gradient-to-br from-brand-teal/25 via-brand-navy to-brand-navy">
              <span className="text-sm text-white/60">hero foto</span>
            </div>
          </div>
          <div className="absolute -bottom-5 -left-5 rounded-2xl bg-white px-5 py-3 text-brand-navy shadow-lg">
            <p className="text-xs font-medium uppercase tracking-wide text-brand-navy/60">
              Sertifikatlı
            </p>
            <p className="text-base font-bold">Qrumerlər</p>
          </div>
        </div>
      </div>
    </section>
  );
}
