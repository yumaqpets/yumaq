import { RESERVE_URL } from "@/lib/site";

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
 * "Rezerv Et" CTA-sı.
 *
 * Bu komponent saytdakı YEGANƏ rezervasiya giriş nöqtəsidir. `/reserve` kimi
 * daxili səhifə YOXDUR — `RESERVE_URL` xarici platformaya gedir və yeni
 * tabda açılır. Yeni "Rezerv" düyməsi lazım olsa, bu komponentdən istifadə et,
 * `<a href>`-i əl ilə yazma.
 */
export function ReserveButton({
  variant = "nav",
  label = "Rezerv Et",
  className = "",
}: {
  variant?: Variant;
  label?: string;
  className?: string;
}) {
  return (
    <a
      href={RESERVE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`${base} ${variants[variant]} ${className}`.trim()}
    >
      {label}
      <span aria-hidden="true">›</span>
    </a>
  );
}
