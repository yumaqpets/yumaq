"use client";

import { useLocale } from "next-intl";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LangIcon } from "./lang-icon";

const LOCALES = [
  { code: "az", label: "AZ" },
  { code: "en", label: "EN" },
  { code: "ru", label: "RU" },
] as const;

export function LocaleSwitcher({ className = "" }: { className?: string }) {
  const locale = useLocale();
  // next-intl-in navigation helper-ləri — hər dil üçün düzgün prefiks
  // qoyur (as-needed: az → "/", en → "/en", ru → "/ru").
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();

  function switchTo(next: string) {
    if (next === locale) return;
    startTransition(() => {
      // pathname locale-prefix-dən təmiz verilir (məs. "/", "/qalereya", "/blog/..."),
      // next-intl özü düzgün prefiksi əlavə edir → blog da EN/RU-da tərcüməlidir.
      router.replace(pathname, { locale: next as never });
    });
  }

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <LangIcon />
      {LOCALES.map((l) => (
        <button
          key={l.code}
          onClick={() => switchTo(l.code)}
          aria-current={l.code === locale ? "true" : undefined}
          className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
            l.code === locale
              ? "bg-brand-teal text-white"
              : "text-white/70 hover:bg-white/10 hover:text-white"
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
