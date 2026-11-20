"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Row = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: string | null;
  durationMin: number | null;
  active: boolean;
  order: number;
};

const empty = { name: "", slug: "", description: "", price: "", durationMin: "", active: true };

export function ServiceManager({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function slugify(s: string) {
    return s
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-");
  }

  async function create(ev: React.FormEvent) {
    ev.preventDefault();
    setErr(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: form.price ? form.price : null,
          durationMin: form.durationMin ? Number(form.durationMin) : null,
          slug: form.slug || slugify(form.name),
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setErr(d.error ?? "Xəta baş verdi.");
      } else {
        setForm(empty);
        setShowForm(false);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function toggle(id: string, active: boolean) {
    await fetch(`/api/admin/services/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !active }),
    });
    router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("Bu xidməti silmək istəyirsiniz?")) return;
    await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div>
      <button
        onClick={() => setShowForm((v) => !v)}
        className="mb-6 rounded-lg bg-brand-navy px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-teal"
      >
        {showForm ? "Bağla" : "+ Yeni xidmət"}
      </button>

      {showForm && (
        <form onSubmit={create} className="mb-8 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Ad *</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Slug</label>
            <input value={form.slug} placeholder={slugify(form.name) || "avtomatik"}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-700">Təsvir</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={2} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Qiymət (AZN)</label>
            <input type="number" step="0.01" min="0" value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Müddət (dəq)</label>
            <input type="number" min="0" value={form.durationMin}
              onChange={(e) => setForm({ ...form, durationMin: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          {err && <p className="sm:col-span-2 text-sm text-red-600">{err}</p>}
          <div className="sm:col-span-2">
            <button disabled={saving}
              className="rounded-lg bg-brand-teal px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
              {saving ? "Saxlanılır…" : "Saxla"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Xidmət</th>
              <th className="px-4 py-3">Qiymət</th>
              <th className="px-4 py-3">Müddət</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Əməliyyat</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3">
                  <div className="font-medium text-brand-navy">{r.name}</div>
                  <div className="text-xs text-slate-500 line-clamp-1">{r.description}</div>
                </td>
                <td className="px-4 py-3 font-medium">{r.price ? `${r.price} AZN` : "—"}</td>
                <td className="px-4 py-3">{r.durationMin ? `${r.durationMin} dəq` : "—"}</td>
                <td className="px-4 py-3">
                  <button onClick={() => toggle(r.id, r.active)}
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${r.active ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                    {r.active ? "Aktiv" : "Deaktiv"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => remove(r.id)} className="text-xs font-medium text-red-600 hover:underline">
                    Sil
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">Hələ xidmət yoxdur.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
