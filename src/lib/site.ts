/**
 * Sayt üzrə ümumi konfiqurasiya.
 *
 * VACİB: Rezervasiya səhifəsi (`/reserve`) bu layihədə YOXDUR və yaradılmayacaq.
 * Saytdakı bütün "Rezerv Et" düymələri xarici rezervasiya platformasına
 * (`RESERVE_URL`) yönləndirir. Bu qərar layihə sahibi tərəfindən verilib.
 */
export const RESERVE_URL = "https://link.rezneed.com/yumaqpets";

export const site = {
  /** Naviqasiyada görünən hüquqi/marketinq ad. */
  name: "Yumaq",
  /** Loqotip mətni (sonunda nöqtə dizayna uyğundur). */
  brand: "Yumaq.",
  description:
    "Bakıda ev heyvanları üçün qrumer salonu — yuma, kəsim, darama və tam baxım xidmətləri.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  /** Xarici rezervasiya linki — düymələrdən yalnız bu istifadə olunur. */
  reserveUrl: RESERVE_URL,
  social: {
    instagram: "https://instagram.com/yumaqpets",
  },
} as const;

/** Naviqasiya bölmələri — hamısı ana səhifədəki anchor-lara işarə edir. */
export const NAV_LINKS = [
  { href: "/#xidmetler", label: "Xidmətlər" },
  { href: "/#nece-isleyir", label: "Necə İşləyir" },
  { href: "/#qalereya", label: "Qalereya" },
  { href: "/#reyler", label: "Rəylər" },
  { href: "/#elaqe", label: "Əlaqə" },
] as const;
