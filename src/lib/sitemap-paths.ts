// Middleware üçün məlum yol dəstləri (fs-dən asılı DEYİL — Edge Runtime üçün).
// Bu faylı kəsməmək üçün yüklə/build fayllarından ayrı saxlanılır.

// Blog məqalə slug-ları — sitemap + routing + middleware ortaq siyahısı.
export const BLOG_SLUGS = [
  "hansi-it-cinsleri-tuk-tokur",
  "pisik-dirnagi-nece-kesilir",
  "it-qulagi-nece-temizlenir",
  "grooming-qiymetleri-baki",
  "pet-barber-nedir-groomingden-ferqi",
  "itin-tuklerine-duzgun-qulluq",
  "bala-itin-ilk-groomer-baximi",
  "pomeranian-spitz-qulluq-yuma-sac-kesimi",
  "pudel-poodle-qulluq-sac-kesimi",
  "baki-da-it-yuma-ve-baxim",
  "baki-da-pisik-baximi-ve-yuma",
  "grooming-nedir-baki-da-qiymetler",
  "maltese-qulluq-tuk-yuma",
  "yorkshire-terrier-qulluq-tuk-sac-kesimi",
  "groomer-kimdir-ne-is-gorur",
  "pisik-tuku-tokulmesi-nece-azaltmali",
] as const;

/** Hər blog slug-ının real lastmod (blog məzmunu yenilənəndə dəyişməlidir). */
export const BLOG_LASTMOD: Record<string, string> = {
  "hansi-it-cinsleri-tuk-tokur": "2026-12-01",
  "pisik-dirnagi-nece-kesilir": "2026-12-02",
  "it-qulagi-nece-temizlenir": "2026-12-03",
  "grooming-qiymetleri-baki": "2026-12-04",
  "pet-barber-nedir-groomingden-ferqi": "2026-12-05",
  "itin-tuklerine-duzgun-qulluq": "2026-11-23",
  "bala-itin-ilk-groomer-baximi": "2026-11-23",
  "pomeranian-spitz-qulluq-yuma-sac-kesimi": "2026-11-23",
  "pudel-poodle-qulluq-sac-kesimi": "2026-11-23",
  "baki-da-it-yuma-ve-baxim": "2026-11-23",
  "baki-da-pisik-baximi-ve-yuma": "2026-11-23",
  "grooming-nedir-baki-da-qiymetler": "2026-11-23",
  "maltese-qulluq-tuk-yuma": "2026-11-23",
  "yorkshire-terrier-qulluq-tuk-sac-kesimi": "2026-11-23",
  "groomer-kimdir-ne-is-gorur": "2026-12-18",
  "pisik-tuku-tokulmesi-nece-azaltmali": "2026-12-30",
};

// Xidmətlər bölməsi — tam yollar (15). Middleware bu listi istifadə edir ki,
// cacheComponents/nfs rejimində belə məlum olmayan URL real 404 versin.
export const XIDMETLER_PATHS: readonly string[] = [
  "/xidmetler",
  "/xidmetler/it-grooming",
  "/xidmetler/pisik-grooming",
  "/xidmetler/it-grooming/yuma-ve-fircalama",
  "/xidmetler/it-grooming/tam-grooming",
  "/xidmetler/it-grooming/sac-kesimi",
  "/xidmetler/it-grooming/dirnaq-kesimi",
  "/xidmetler/it-grooming/qulaq-temizlenmesi",
  "/xidmetler/it-grooming/ilk-baxim",
  "/xidmetler/pisik-grooming/yuma-ve-fircalama",
  "/xidmetler/pisik-grooming/tam-grooming",
  "/xidmetler/pisik-grooming/sac-kesimi",
  "/xidmetler/pisik-grooming/dirnaq-kesimi",
  "/xidmetler/pisik-grooming/qulaq-temizlenmesi",
  "/xidmetler/pisik-grooming/ilk-baxim",
];
