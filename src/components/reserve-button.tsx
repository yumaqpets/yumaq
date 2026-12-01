import { RESERVE_URL } from "@/lib/site";
import { getTranslations } from "next-intl/server";

type Variant = "nav" | "hero" | "band";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold " +
  "bg-brand-orange text-white shadow-sm transition hover:brightness-110 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/60 " +
  "focus-visible:ring-offset-2";

const variants: Record<Variant, string> = {
  nav: "px-4 py-2 text-sm",
  hero: "px-6 py-3 text-base",
  band: "px-7 py-3.5 text-base",
};

/**
 * "Rezerv Et" CTA-sı (dilə uyğun: Rezerv Et / Book Now / Записаться).
 *
 * Bu komponent saytdakı YEGANƏ rezervasiya giriş nöqtəsidir. `RESERVE_URL`
 * xarici rezervasiya platformasına (Rezneed) gedir və yeni tabda açılır.
 * Yeni "Rezerv" düyməsi lazım olsa, bu komponentdən istifadə et, `<a href>`-i
 * əl ilə yazma.
 */
export async function ReserveButton({
  variant = "nav",
  label,
  className = "",
}: {
  variant?: Variant;
  label?: string;
  className?: string;
}) {
  let t: string | undefined;
  try {
    const tr = await getTranslations("nav");
    t = tr("book");
  } catch {
    t = undefined;
  }
  const text = label ?? t ?? "Rezerv Et";
  return (
    <a
      href={RESERVE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`${base} ${variants[variant]} ${className}`.trim()}
    >
      {text}
      <span aria-hidden="true">›</span>
    </a>
  );
}
