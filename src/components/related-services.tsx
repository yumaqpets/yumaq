import { Link } from "@/i18n/navigation";

// Məqalə slugu → xidmət bölməsi linki + dilə uyğun açar mətn (Task 4)
const RELATED: { slugs: string[]; href: string; anchor: Record<string, string> }[] = [
  {
    slugs: [
      "hansi-it-cinsleri-tuk-tokur",
      "pomeranian-spitz-qulluq-yuma-sac-kesimi",
      "pudel-poodle-qulluq-sac-kesimi",
      "maltese-qulluq-tuk-yuma",
      "yorkshire-terrier-qulluq-tuk-sac-kesimi",
    ],
    href: "/xidmetler/it-grooming",
    anchor: { az: "Bakıda it grooming", en: "Dog grooming in Baku", ru: "Груминг собак в Баку" },
  },
  {
    slugs: [
      "pisik-dirnagi-nece-kesilir",
    ],
    href: "/xidmetler/pisik-grooming/dirnaq-kesimi",
    anchor: { az: "Bakıda pişik dırnaq kəsimi", en: "Cat nail trimming in Baku", ru: "Стрижка когтей кошке в Баку" },
  },
  {
    slugs: ["baki-da-pisik-baximi-ve-yuma", "pisik-tuku-tokulmesi-nece-azaltmali"],
    href: "/xidmetler/pisik-grooming",
    anchor: { az: "Bakıda pişik grooming", en: "Cat grooming in Baku", ru: "Груминг кошек в Баку" },
  },
  {
    slugs: ["it-qulagi-nece-temizlenir"],
    href: "/xidmetler/it-grooming/qulaq-temizlenmesi",
    anchor: { az: "Bakıda it qulaq təmizlənməsi", en: "Dog ear cleaning in Baku", ru: "Чистка ушей собаке в Баку" },
  },
  {
    slugs: [
      "grooming-qiymetleri-baki",
      "pet-barber-nedir-groomingden-ferqi",
      "grooming-nedir-baki-da-qiymetler",
      "baki-da-it-yuma-ve-baxim",
      "groomer-kimdir-ne-is-gorur",
    ],
    href: "/xidmetler",
    anchor: { az: "Bütün xidmətlər", en: "All services", ru: "Все услуги" },
  },
];

/** Blog məqaləsinin mövzusuna uyğun xidmət bölməsinə görünən link (3 dildə; next-intl Link prefiks əlavə edir). */
export function RelatedServices({ slug, locale }: { slug: string; locale: string }) {
  const match = RELATED.find((r) => r.slugs.includes(slug));
  if (!match) return null;
  const anchor = match.anchor[locale] ?? match.anchor.az;
  return (
    <div className="mt-12 rounded-2xl bg-brand-mist/40 p-6">
      <p className="text-sm font-semibold text-brand-navy">
        <Link
          href={match.href}
          className="font-semibold text-brand-teal underline underline-offset-2 hover:text-brand-navy"
        >
          {anchor}
        </Link>
      </p>
    </div>
  );
}
