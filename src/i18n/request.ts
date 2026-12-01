import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

// Mesajları statik importlayaq ki, Turbopack/build zamanı əmin şəkildə yüklənsin
import az from "../messages/az.json";
import en from "../messages/en.json";
import ru from "../messages/ru.json";

const MESSAGES: Record<string, typeof az> = { az, en, ru };

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    messages: MESSAGES[locale] ?? az,
  };
});
