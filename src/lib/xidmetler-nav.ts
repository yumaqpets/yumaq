// Xidmətlər bölməsi naviqasiya məlumatı (Task 2).
// Hər səhifə EN/RU-da da (noindex) versiyasıyla mövcud olduğu üçün dropdown
// hər dildə açılır və linklər locale-əsaslı prefikslə qurulur.
export type ServiceNavChild = { label: string; labelKey: string; href: string };
export type ServiceNavGroup = { label: string; labelKey: string; href: string; services: ServiceNavChild[] };

export const XIDMETLER_NAV: ServiceNavGroup[] = [
  {
    label: "İtlər üçün",
    labelKey: "xidmetlerNav.dogs",
    href: "/xidmetler/it-grooming",
    services: [
      { label: "Yuma və fırçalama", labelKey: "xidmetlerNav.bath", href: "/xidmetler/it-grooming/yuma-ve-fircalama" },
      { label: "Tam grooming", labelKey: "xidmetlerNav.full", href: "/xidmetler/it-grooming/tam-grooming" },
      { label: "Saç kəsimi", labelKey: "xidmetlerNav.cut", href: "/xidmetler/it-grooming/sac-kesimi" },
      { label: "Dırnaq kəsimi", labelKey: "xidmetlerNav.nails", href: "/xidmetler/it-grooming/dirnaq-kesimi" },
      { label: "Qulaq təmizlənməsi", labelKey: "xidmetlerNav.ears", href: "/xidmetler/it-grooming/qulaq-temizlenmesi" },
      { label: "İlk baxım", labelKey: "xidmetlerNav.first", href: "/xidmetler/it-grooming/ilk-baxim" },
    ],
  },
  {
    label: "Pişiklər üçün",
    labelKey: "xidmetlerNav.cats",
    href: "/xidmetler/pisik-grooming",
    services: [
      { label: "Yuma və fırçalama", labelKey: "xidmetlerNav.bath", href: "/xidmetler/pisik-grooming/yuma-ve-fircalama" },
      { label: "Tam grooming", labelKey: "xidmetlerNav.full", href: "/xidmetler/pisik-grooming/tam-grooming" },
      { label: "Saç kəsimi", labelKey: "xidmetlerNav.cut", href: "/xidmetler/pisik-grooming/sac-kesimi" },
      { label: "Dırnaq kəsimi", labelKey: "xidmetlerNav.nails", href: "/xidmetler/pisik-grooming/dirnaq-kesimi" },
      { label: "Qulaq təmizlənməsi", labelKey: "xidmetlerNav.ears", href: "/xidmetler/pisik-grooming/qulaq-temizlenmesi" },
      { label: "İlk baxım", labelKey: "xidmetlerNav.first", href: "/xidmetler/pisik-grooming/ilk-baxim" },
    ],
  },
];

/** EN/RU nav üçün "Xidmətlər" ana-səhifə anchor (dinamik → locale-aware). */
export const SERVICES_ANCHOR = "#xidmetler";

/** AZ path-ı locale-a uyğun prefiksləyir (az → /xidmetler/..., en/ru → /en/xidmetler/...). */
export function localizedServicePath(href: string, locale: string): string {
  if (locale === "az") return href;
  return `/${locale}${href}`;
}

export const SERVICE_CHILD_LABELS: string[] = [
  "Yuma və fırçalama",
  "Tam grooming",
  "Saç kəsimi",
  "Dırnaq kəsimi",
  "Qulaq təmizlənməsi",
  "İlk baxım",
];
