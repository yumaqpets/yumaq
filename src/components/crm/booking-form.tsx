"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Service = { id: string; name: string; price: string | null; durationMin: number | null };
type Groomer = { id: string; name: string; color: string | null };

type Props = {
  services: Service[];
  groomers: Groomer[];
};

function todayStr(): string {
  const d = new Date();
  const off = d.getTimezoneOffset();
  const local = new Date(d.getTime() - off * 60 * 1000);
  return local.toISOString().slice(0, 10);
}

function addDays(s: string, n: number): string {
  const d = new Date(`${s}T00:00:00`);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

export function BookingForm({ services, groomers }: Props) {
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Record<string, string[]>>({});
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selected, setSelected] = useState<{ groomerId: string; timeSlot: string } | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [petName, setPetName] = useState("");
  const [petType, setPetType] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [sending, setSending] = useState(false);

  const today = useMemo(() => todayStr(), []);
  const maxDate = useMemo(() => addDays(today, 60), [today]);

  const loadSlots = useCallback(async (svc: string, dt: string) => {
    if (!svc || !dt) return;
    setLoadingSlots(true);
    setSlots({});
    try {
      const res = await fetch(`/api/crm/slots?date=${dt}&serviceId=${svc}`);
      const data = await res.json();
      setSlots(data.slots ?? {});
    } catch {
      setSlots({});
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  useEffect(() => {
    if (serviceId && date) loadSlots(serviceId, date);
  }, [serviceId, date, loadSlots]);

  const allSlots = useMemo(() => {
    const set = new Set<string>();
    for (const g of groomers) for (const s of slots[g.id] ?? []) set.add(s);
    return Array.from(set).sort();
  }, [slots, groomers]);

  function choose(groomerId: string, timeSlot: string) {
    setSelected({ groomerId, timeSlot });
    setError("");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!selected) {
      setError("Zəhmət olmasa vaxt seçin.");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/crm/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name, email, phone, petName, petType, notes,
          groomerId: selected.groomerId,
          serviceId,
          date, timeSlot: selected.timeSlot,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Rezerv yaradıla bilmədi.");
        return;
      }
      setSuccess("Rezerviniz qeyd olundu! Təsdiq WhatsApp ilə sizə göndəriləcək.");
      setSelected(null);
    } catch {
      setError("Xəta baş verdi. Lütfən yenidən cəhd edin.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-semibold text-brand-navy">Xidmət</label>
          <select
            value={serviceId}
            onChange={(e) => { setServiceId(e.target.value); setSelected(null); }}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-teal focus:outline-none"
            required
          >
            <option value="">— Xidmət seçin —</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}{s.price ? ` · ${s.price} AZN` : ""}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-brand-navy">Tarix</label>
          <input
            type="date"
            value={date}
            min={today}
            max={maxDate}
            onChange={(e) => { setDate(e.target.value); setSelected(null); }}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-teal focus:outline-none"
            required
          />
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-brand-navy">
          Mövcud vaxtlar {loadingSlots && <span className="ml-1 text-xs text-slate-400">yüklənir…</span>}
        </label>
        {allSlots.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-400">
            {serviceId && date ? "Bu gün üçün boş vaxt yoxdur — başqa tarix seçin." : "Əvvəlcə xidmət və tarix seçin."}
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {groomers.map((g) => (
                <div key={g.id}>
                  <p className="mb-2 text-sm font-bold text-brand-navy" style={{ borderLeft: `4px solid ${g.color ?? "#0e7a7d"}`, paddingLeft: 8 }}>
                    {g.name}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(slots[g.id] ?? []).map((s) => {
                      const active = selected?.groomerId === g.id && selected.timeSlot === s;
                      return (
                        <button
                          type="button"
                          key={s}
                          onClick={() => choose(g.id, s)}
                          className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
                            active
                              ? "border-brand-teal bg-brand-teal text-white"
                              : "border-slate-200 bg-slate-50 text-brand-navy hover:border-brand-teal"
                          }`}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="mb-4 text-sm font-bold text-brand-navy">Məlumatlarınız</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-semibold text-brand-navy">Adınız *</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-teal focus:outline-none" required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-brand-navy">Heyvanınızın adı</label>
            <input value={petName} onChange={(e) => setPetName(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-teal focus:outline-none" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-brand-navy">E-poçt *</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-teal focus:outline-none" required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-brand-navy">WhatsApp nömrəsi *</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-teal focus:outline-none" placeholder="+994 55 ..." required />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-semibold text-brand-navy">Heyvanın növü</label>
            <select value={petType} onChange={(e) => setPetType(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-teal focus:outline-none">
              <option value="">— Seçin —</option>
              <option value="dog">İt</option>
              <option value="cat">Pişik</option>
              <option value="other">Digər</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-semibold text-brand-navy">Qeyd (istəyə bağlı)</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-teal focus:outline-none" />
          </div>
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {success && <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{success}</div>}

      <button
        type="submit"
        disabled={sending || !selected}
        className="w-full rounded-xl bg-brand-orange px-6 py-3.5 text-base font-bold text-white transition hover:bg-brand-orange/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {sending ? "Göndərilir…" : "Rezervi təsdiqlə"}
      </button>
    </form>
  );
}

// input üslubunu pages/globals.css-dəki kimi, lokalde təmin edək