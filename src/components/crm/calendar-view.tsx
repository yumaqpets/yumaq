"use client";

import { useCallback, useEffect, useState } from "react";

type Groomer = { id: string; name: string; color: string | null };
type Appt = {
  id: string; name: string; email: string; phone: string | null;
  petName: string | null; timeSlot: string; status: string; notes: string | null;
  groomerId: string | null;
};

type Props = {
  initialDate: string;
  today: string;
  groomers: Groomer[];
  appointments: Appt[];
  role: string;
};

const SLOTS: string[] = [];
for (let i = 660; i < 1200; i += 30) {
  SLOTS.push(`${String(Math.floor(i / 60)).padStart(2, "0")}:${String(i % 60).padStart(2, "0")}`);
}

const STATUS_META: Record<string, { label: string; cls: string }> = {
  pending: { label: "Gözləyir", cls: "bg-amber-100 text-amber-700" },
  confirmed: { label: "Təsdiq edilib", cls: "bg-teal-100 text-teal-700" },
  completed: { label: "Tamamlandı", cls: "bg-green-100 text-green-700" },
  cancelled: { label: "Ləğv edildi", cls: "bg-red-100 text-red-600" },
};

export function CalendarView({ initialDate, today, groomers, appointments, role }: Props) {
  const [date, setDate] = useState(initialDate);
  const [lists, setLists] = useState<Appt[]>(appointments);

  const load = useCallback(async (d: string) => {
    try {
      const res = await fetch(`/api/admin/appointments?date=${d}`);
      const data = await res.json();
      if (data.ok) setLists(data.appointments ?? []);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => { load(date); }, [date, load]);
  useEffect(() => { setLists(appointments); }, [appointments]);

  function shift(delta: number) {
    const d = new Date(`${date}T00:00:00`);
    d.setDate(d.getDate() + delta);
    setDate(d.toISOString().slice(0, 10));
  }

  async function setStatus(id: string, status: string) {
    const res = await fetch(`/api/admin/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) setLists((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  }

  async function sendWhatsApp(id: string) {
    if (!confirm("WhatsApp xatırlatması göndərilsin?")) return;
    const res = await fetch(`/api/admin/appointments/${id}/whatsapp`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) alert("Xatırlatma göndərildi ✅");
    else alert(data.error ?? "Göndərilə bilmədi.");
  }

  const dayParts = date.split("-");
  const dayLabel = `${dayParts[2]}.${dayParts[1]}.${dayParts[0]}`;

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button onClick={() => shift(-1)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold hover:bg-slate-50">←</button>
          <input type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm" />
          <button onClick={() => shift(1)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold hover:bg-slate-50">→</button>
        </div>
        <span className="text-sm font-semibold text-brand-navy">{dayLabel}</span>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[640px]" style={{ display: "grid", gridTemplateColumns: `70px repeat(${groomers.length}, 1fr)`, gap: 8 }}>
          <div />
          {groomers.map((g) => (
            <div key={g.id} className="rounded-t-lg px-3 py-2 text-sm font-bold text-white" style={{ background: g.color ?? "#0e7a7d" }}>
              {g.name}
            </div>
          ))}
          {SLOTS.map((slot) => (
            <CalendarRow key={slot} slot={slot} groomers={groomers} appts={lists} role={role} onStatus={setStatus} onWhatsApp={sendWhatsApp} />
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-500">
        {Object.entries(STATUS_META).map(([k, v]) => (
          <span key={k} className="flex items-center gap-1.5">
            <span className={`inline-block h-3 w-3 rounded-full ${v.cls}`} /> {v.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function CalendarRow({
  slot, groomers, appts, role, onStatus, onWhatsApp,
}: {
  slot: string; groomers: Groomer[]; appts: Appt[]; role: string;
  onStatus: (id: string, s: string) => void;
  onWhatsApp: (id: string) => void;
}) {
  return (
    <>
      <div className="py-1 text-xs font-semibold text-slate-500">{slot}</div>
      {groomers.map((g) => {
        const appt = appts.find((a) => a.groomerId === g.id && a.timeSlot === slot);
        if (!appt) return <div key={g.id} className="rounded-lg border border-dashed border-slate-200" />;
        const meta = STATUS_META[appt.status] ?? STATUS_META.pending;
        return (
          <div key={g.id} className="rounded-lg border border-slate-200 bg-white p-2">
            <p className="text-sm font-bold text-brand-navy">
              {appt.petName ? `${appt.petName} · ` : ""}{appt.name}
            </p>
            {appt.phone && <p className="text-xs text-slate-500">{appt.phone}</p>}
            {appt.notes && <p className="mt-0.5 text-xs text-slate-400">📝 {appt.notes}</p>}
            {role === "admin" && (
              <select
                value={appt.status}
                onChange={(e) => onStatus(appt.id, e.target.value)}
                className={`mt-1.5 rounded-md px-1.5 py-0.5 text-xs font-semibold ${meta.cls} border-0`}
              >
                {Object.entries(STATUS_META).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            )}
            {appt.phone && (
              <button
                onClick={() => onWhatsApp(appt.id)}
                className="mt-1.5 block text-xs font-semibold text-[#25d366] hover:underline"
              >
                📲 WhatsApp xatırlatma göndər
              </button>
            )}
          </div>
        );
      })}
    </>
  );
}
