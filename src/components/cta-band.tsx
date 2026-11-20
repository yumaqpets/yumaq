import { ReserveButton } from "@/components/reserve-button";

/** Alt CTA zolağı.
 *  TODO(təsdiq): final dizayndakı dəqiq mətn təsdiqlənməlidir. */
export function CtaBand() {
  return (
    <section className="bg-brand-teal py-16">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-6 px-5 text-center">
        <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Heyvanınızın spa günü üçün hazırsınız?
        </h2>
        <p className="max-w-xl text-base leading-relaxed text-white/85">
          Onlayn rezervasiya 2 dəqiqə çəkir — xidməti, tarixi və saatı seç, qalanını biz edək.
        </p>
        <ReserveButton variant="band" label="Görüşünüzü Rezerv Edin" />
      </div>
    </section>
  );
}
