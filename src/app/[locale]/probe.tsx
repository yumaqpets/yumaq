import { getTranslations } from "next-intl/server";
export default async function Probe() {
  const t = await getTranslations();
  return <div data-probe={t("hero.titlePart1")}>P1={t("hero.titlePart1")} P2={t("hero.titlePart2")}</div>;
}
