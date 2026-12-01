import { getTranslations } from "next-intl/server";
import { ReserveButton } from "@/components/reserve-button";

export async function CtaBand() {
  const t = await getTranslations();
  return (
    <section className="bg-brand-teal py-16">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-6 px-5 text-center">
        <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {t("cta.title")}
        </h2>
        <p className="max-w-xl text-base leading-relaxed text-white/85">{t("cta.subtext")}</p>
        <ReserveButton variant="band" />
      </div>
    </section>
  );
}
