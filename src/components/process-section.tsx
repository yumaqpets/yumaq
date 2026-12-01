import { getTranslations } from "next-intl/server";
import { ReserveButton } from "@/components/reserve-button";

export async function ProcessSection() {
  const t = await getTranslations();

  const steps = [
    { no: "01", title: t("process.step1Title"), body: t("process.step1Body") },
    { no: "02", title: t("process.step2Title"), body: t("process.step2Body") },
    { no: "03", title: t("process.step3Title"), body: t("process.step3Body") },
    { no: "04", title: t("process.step4Title"), body: t("process.step4Body") },
  ];

  return (
    <section id="nece-isleyir" className="bg-brand-navy py-20 text-white">
      <div className="mx-auto max-w-[1200px] px-5">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-teal">
            {t("process.eyebrow")}
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            {t("process.title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/70">{t("process.subtext")}</p>
        </div>

        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li key={step.no} className="border-t border-white/15 pt-6">
              <span className="text-3xl font-bold text-brand-teal">{step.no}</span>
              <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/65">{step.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-14">
          <ReserveButton variant="band" />
        </div>
      </div>
    </section>
  );
}
