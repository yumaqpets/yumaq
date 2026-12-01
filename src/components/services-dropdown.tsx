"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { XIDMETLER_NAV } from "@/lib/xidmetler-nav";

/**
 * Desktop nav üçün "Xidmətlər" dropdown.
 * - Parent link hər zaman real xidmətlər səhifəsinə gedir (crawler görür).
 * - Hover VEYA keyboard focus ilə açılır, Esc ilə bağlanır.
 * - Hər dildə açılır; next-intl Link özü locale prefiksi əlavə edir.
 * - Alt label-lər hər dil üçün tərcümə keys (xidmetlerNav.*) ilə göstərilir.
 */
export function ServicesDropdown({
  label,
  locale: _locale,
}: {
  label: string;
  locale: string;
}) {
  const [open, setOpen] = useState(false);
  const tNav = useTranslations();
  const rootRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function onClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  return (
    <li
      ref={rootRef}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <Link
        href="/xidmetler"
        className="inline-flex items-center gap-1 text-sm font-medium text-white/75 transition hover:text-white"
        onFocus={() => setOpen(true)}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="true"
        aria-expanded={open}
      >
        {label}
        <svg viewBox="0 0 12 12" className={`h-3 w-3 transition ${open ? "rotate-180" : ""}`} fill="currentColor">
          <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </svg>
      </Link>

      {open && (
        <div
          className="absolute left-0 top-full z-50 pt-2"
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
        >
          <div className="w-[560px] rounded-2xl border border-white/10 bg-brand-navy p-5 shadow-2xl">
            <div className="grid grid-cols-2 gap-6">
              {XIDMETLER_NAV.map((group) => (
                <div key={group.href}>
                  <Link
                    href={group.href}
                    className="text-xs font-bold uppercase tracking-wider text-brand-teal hover:underline"
                  >
                    {tNav(group.labelKey)} ›
                  </Link>
                  <ul className="mt-3 space-y-1">
                    {group.services.map((s) => (
                      <li key={s.href}>
                        <Link
                          href={s.href}
                          className="block rounded-md px-2 py-1.5 text-sm text-white/80 transition hover:bg-white/10 hover:text-white"
                        >
                          {tNav(s.labelKey)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </li>
  );
}

