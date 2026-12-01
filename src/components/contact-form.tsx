"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

type Status = "idle" | "sending" | "ok" | "error";

export function ContactForm() {
  const t = useTranslations();
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    setStatus("sending");
    setMessage("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as { error?: string };

      if (!res.ok) {
        setStatus("error");
        setMessage(json.error ?? t("contact.error"));
        return;
      }

      setStatus("ok");
      setMessage(t("contact.success"));
      form.reset();
    } catch {
      setStatus("error");
      setMessage(t("contact.netError"));
    }
  }

  const field =
    "w-full rounded-xl border border-brand-navy/15 bg-white px-4 py-3 text-sm text-brand-navy outline-none transition placeholder:text-brand-navy/40 focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/25";

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-brand-navy/60">
            {t("contact.name")}
          </span>
          <input name="name" required minLength={2} className={field} placeholder={t("contact.name")} />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-brand-navy/60">
            {t("contact.email")}
          </span>
          <input
            name="email"
            type="email"
            required
            className={field}
            placeholder="ad@example.com"
          />
        </label>
      </div>

      <label className="grid gap-1.5">
        <span className="text-xs font-semibold uppercase tracking-wide text-brand-navy/60">
          {t("contact.phone")}
        </span>
        <input name="phone" className={field} placeholder="+994 ..." />
      </label>

      <label className="grid gap-1.5">
        <span className="text-xs font-semibold uppercase tracking-wide text-brand-navy/60">
          {t("contact.message")}
        </span>
        <textarea
          name="message"
          required
          minLength={5}
          rows={4}
          className={field}
          placeholder={t("contact.message")}
        />
      </label>

      <button
        type="submit"
        disabled={status === "sending"}
        className="justify-self-start rounded-full bg-brand-orange px-7 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
      >
        {status === "sending" ? t("contact.sending") : t("contact.submit")}
      </button>

      {message && (
        <p
          role="status"
          className={`text-sm ${status === "ok" ? "text-brand-teal" : "text-red-600"}`}
        >
          {message}
        </p>
      )}
    </form>
  );
}
