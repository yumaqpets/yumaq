import { ReserveButton } from "@/components/reserve-button";

/** Dizayndan dəqiq oxunmuş mətnlər. */
const STEPS = [
  {
    no: "01",
    title: "Onlayn Rezerv Et",
    body: "Xidmət seç, tarix və saat seç, heyvanının məlumatlarını daxil et — hamısı 2 dəqiqədən az vaxt aparır.",
  },
  {
    no: "02",
    title: "Gətir",
    body: "Heyvanını salonumuza gətir. Hər heyvanı adıyla qarşılayır, ona rahat hiss etdiririk.",
  },
  {
    no: "03",
    title: "Biz Baxırıq",
    body: "Sertifikatlı qrumerlərimiz sevgi ilə işə başlayır. Bitəndə sizi SMS ilə xəbərdar edirik.",
  },
  {
    no: "04",
    title: "Al və Parılda",
    body: "Heyvanın təzə, qıvrıcıq və göstərişə hazır! Evdə saxlamaq üçün ipuçları da veririk.",
  },
];

export function ProcessSection() {
  return (
    <section id="nece-isleyir" className="bg-brand-navy py-20 text-white">
      <div className="mx-auto max-w-[1200px] px-5">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-teal">
            Sadə proses
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Necə işləyir?
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/70">
            Heyvanınızın baxımını almaq çox asandır. Başdan sona nə gözlədiyinizi bilirsiniz.
          </p>
        </div>

        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <li key={step.no} className="border-t border-white/15 pt-6">
              <span className="text-3xl font-bold text-brand-teal">{step.no}</span>
              <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/65">{step.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-14">
          <ReserveButton variant="band" label="Görüşünüzü Rezerv Edin" />
        </div>
      </div>
    </section>
  );
}
