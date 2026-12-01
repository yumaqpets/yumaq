/**
 * Sayt üzrə ümumi konfiqurasiya.
 *
 * Rezervasiya XARİCİ platformada aparılır: bütün "Rezerv Et" düymələri
 * `RESERVE_URL` (Rezneed) ünvanına, yeni tabda işarə edir. Daxili rezerv
 * forması yoxdur.
 */
export const RESERVE_URL = "https://link.rezneed.com/yumaqpets";

export const site = {
  /** Naviqasiyada görünən hüquqi/marketinq ad. */
  name: "Yumaq",
  /** Loqotip mətni (sonunda nöqtə dizayna uyğundur). */
  brand: "Yumaq.",
  description:
    "Bakıda ev heyvanları üçün groomer salonu — yuma, kəsim, darama və tam baxım xidmətləri.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  /**
   * Əlaqə telefon nömrəsi (WhatsApp da bu nömrəyə gedir):
   * +994 55 391 65 25 → wa.me/994553916525
   */
  phoneDisplay: "+994 55 391 65 25",
  phoneRaw: "994553916525",
  whatsappUrl: "https://wa.me/994553916525",
  social: {
    instagram: "https://www.instagram.com/yumaq.pets",
    tiktok: "https://tiktok.com/@yumaq.pets",
  },
} as const;

/** Naviqasiya bölmələri — hamısı ana səhifədəki anchor-lara işarə edir. */
export const NAV_LINKS = [
  { href: "/#xidmetler", label: "Xidmətlər" },
  { href: "/#nece-isleyir", label: "Necə İşləyir" },
  { href: "/#qalereya", label: "Qalereya" },
  { href: "/#reyler", label: "Rəylər" },
  { href: "/blog", label: "Blog" },
  { href: "/#elaqe", label: "Əlaqə" },
] as const;
