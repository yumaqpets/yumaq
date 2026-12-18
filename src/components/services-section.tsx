import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { RESERVE_URL } from "@/lib/site";

type Service = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: string | null;
  durationMin: number | null;
};

// DB kart mətnləri AZ-dir — EN/RU üçün slug-a görə tərcümə (Task 4).
const CARD_TRANSLATIONS: Record<
  string,
  Record<string, { name: string; description: string }>
> = {
  en: {
    "tuyulma-ve-fircalama": {
      name: "Bath & Brush",
      description:
        "Deep cleaning with premium shampoo, conditioner, drying and brushing for a sparkling result.",
    },
    "tam-baxim": {
      name: "Full Grooming",
      description:
        "Bathing, drying, haircut, nail trimming, ear cleaning and a bandana. Your pet goes home looking its best.",
    },
    "sac-kesimi-ve-stil": {
      name: "Haircut & Styling",
      description:
        "Breed-appropriate cuts or custom styles. We choose the look your pet will love together.",
    },
    "dirnaq-kesimi": {
      name: "Nail Trimming",
      description:
        "Safe, stress-free nail care so your pet can walk comfortably. Filing is included.",
    },
    "qulaq-temizlenmesi": {
      name: "Ear Cleaning",
      description:
        "Gentle ear cleaning that helps prevent infections. An important step for your pet's health.",
    },
    "ilk-baxim-korpe": {
      name: "First Grooming (Baby)",
      description:
        "A calm, patient first grooming for babies under 6 months. We make the first experience a good one.",
    },
  },
  ru: {
    "tuyulma-ve-fircalama": {
      name: "Мытьё и расчёсывание (Bath & Brush)",
      description:
        "Глубокая очистка премиум-шампунем, кондиционер, сушка и расчёсывание: результат — чистота и блеск.",
    },
    "tam-baxim": {
      name: "Полный груминг (Full Grooming)",
      description:
        "Мытьё, сушка, стрижка, стрижка когтей, чистка ушей и бандана. Ваш питомец вернётся домой в лучшем виде.",
    },
    "sac-kesimi-ve-stil": {
      name: "Стрижка и стиль",
      description:
        "Стрижка по породе или особый стиль. Вместе выбираем образ, который понравится вашему питомцу.",
    },
    "dirnaq-kesimi": {
      name: "Стрижка когтей",
      description:
        "Безопасный уход за когтями без стресса, чтобы питомцу было удобно ходить. Шлифовка включена.",
    },
    "qulaq-temizlenmesi": {
      name: "Чистка ушей",
      description:
        "Бережная чистка ушей, помогающая предотвращать инфекции. Важный шаг для здоровья питомца.",
    },
    "ilk-baxim-korpe": {
      name: "Первый груминг (малыш)",
      description:
        "Спокойный и бережный первый груминг для малышей до 6 месяцев. Делаем первый опыт приятным.",
    },
  },
};

// Düymə mətnləri — prompt tərcümələri ilə (Task 4).
const BOOK_CTA: Record<string, string> = {
  az: "Rezerv Et ›",
  en: "Book this service ›",
  ru: "Записаться на услугу ›",
};

// Xidmət kartı şəkilləri — hər xidmətə uyğun (public/images/services/).
const SERVICE_IMAGES: Record<string, string> = {
  "tam-baxim": "/images/services/tam-baxim.webp",
  "sac-kesimi-ve-stil": "/images/services/sac-kesimi-ve-stil.webp",
  "tuyulma-ve-fircalama": "/images/services/tuyulma-ve-fircalama.webp",
  "dirnaq-kesimi": "/images/services/dirnaq-kesimi.webp",
  "qulaq-temizlenmesi": "/images/services/qulaq-temizlenmesi.webp",
  "ilk-baxim-korpe": "/images/services/ilk-baxim-korpe.webp",
};

const SECTION_LINKS: Record<string, { all: string; dog: string; cat: string }> = {
  az: { all: "Bütün xidmətlər →", dog: "İt grooming →", cat: "Pişik grooming →" },
  en: { all: "All services →", dog: "Dog grooming →", cat: "Cat grooming →" },
  ru: { all: "Все услуги →", dog: "Груминг собак →", cat: "Груминг кошек →" },
};

export async function ServicesSection({ services }: { services: Service[] }) {
  const t = await getTranslations();
  const locale = await getLocale();
  const cards = CARD_TRANSLATIONS[locale] ?? {};
  const bookCta = BOOK_CTA[locale] ?? "Rezerv Et ›";
  const links = SECTION_LINKS[locale] ?? SECTION_LINKS.az;

  return (
    <section id="xidmetler" className="bg-white py-20">
      <div className="mx-auto max-w-[1200px] px-5">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-teal">
            {t("services.eyebrow")}
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-brand-navy sm:text-4xl">
            {t("services.title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-brand-navy/60">
            {t("services.subtext")}
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const tr = cards[service.slug];
            const name = tr?.name ?? service.name;
            const description = tr?.description ?? service.description;
            return (
              <article
                key={service.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-brand-navy/8 bg-brand-sand transition hover:border-brand-teal/40 hover:shadow-lg"
              >
                {SERVICE_IMAGES[service.slug] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={SERVICE_IMAGES[service.slug]}
                    alt={name}
                    className="aspect-[16/9] w-full object-cover"
                    loading="lazy"
                  />
                )}
                <div className="flex flex-1 flex-col p-7">
                  <h3 className="text-xl font-bold text-brand-navy">{name}</h3>

                  <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
                    {service.price && (
                      <span className="rounded-full bg-brand-navy px-3 py-1 font-semibold text-white">
                        {Number(service.price).toFixed(0)} AZN {t("services.fromAZN")}
                      </span>
                    )}
                    {service.durationMin && (
                      <span className="text-brand-navy/55">{service.durationMin} {t("services.min")}</span>
                    )}
                  </div>

                  {description && (
                    <p className="mt-5 flex-1 text-sm leading-relaxed text-brand-navy/65">
                      {description}
                    </p>
                  )}

                  <a
                    href={RESERVE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-7 text-sm font-semibold text-brand-orange transition hover:underline"
                  >
                    {bookCta}
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Hub + kateqoriya linkləri — xidmət səhifələrinə (hər 3 dildə indexable-dir) */}
      <div className="mx-auto mt-14 max-w-[1200px] px-5">
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-brand-mist/30 p-6 sm:flex-row sm:gap-8">
          <Link href="/xidmetler" className="text-sm font-semibold text-brand-teal hover:underline">
            {links.all}
          </Link>
          <Link
            href="/xidmetler/it-grooming"
            className="text-sm font-semibold text-brand-navy/70 hover:text-brand-teal hover:underline"
          >
            {links.dog}
          </Link>
          <Link
            href="/xidmetler/pisik-grooming"
            className="text-sm font-semibold text-brand-navy/70 hover:text-brand-teal hover:underline"
          >
            {links.cat}
          </Link>
        </div>
      </div>
    </section>
  );
}
