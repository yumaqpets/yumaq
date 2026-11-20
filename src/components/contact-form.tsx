"use client";

import { useState } from "react";

type Status = "idle" | "sending" | "ok" | "error";

export function ContactForm() {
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
        setMessage(json.error ?? "Mesaj göndərilə bilmədi.");
        return;
      }

      setStatus("ok");
      setMessage("Təşəkkürlər! Mesajınız göndərildi, tezliklə əlaqə saxlayacağıq.");
      form.reset();
    } catch {
      setStatus("error");
      setMessage("Şəbəkə xətası — bir az sonra yenidən cəhd edin.");
    }
  }

  const field =
    "w-full rounded-xl border border-brand-navy/15 bg-white px-4 py-3 text-sm text-brand-navy outline-none transition placeholder:text-brand-navy/40 focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/25";

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-brand-navy/60">
            Ad
          </span>
          <input name="name" required minLength={2} className={field} placeholder="Adınız" />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-brand-navy/60">
            E-poçt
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
          Telefon (istəyə bağlı)
        </span>
        <input name="phone" className={field} placeholder="+994 ..." />
      </label>

      <label className="grid gap-1.5">
        <span className="text-xs font-semibold uppercase tracking-wide text-brand-navy/60">
          Mesaj
        </span>
        <textarea
          name="message"
          required
          minLength={5}
          rows={4}
          className={field}
          placeholder="Heyvanınız haqqında bir neçə söz..."
        />
      </label>

      <button
        type="submit"
        disabled={status === "sending"}
        className="justify-self-start rounded-full bg-brand-orange px-7 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
      >
        {status === "sending" ? "Göndərilir..." : "Mesaj göndər"}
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
