"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Row = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  imageUrl: string | null;
  active: boolean;
};

const empty = { title: "", slug: "", excerpt: "", content: "", imageUrl: "", author: "" };

export function BlogManager({ posts }: { posts: Row[] }) {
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
      const res = await fetch("/api/admin/blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          slug: form.slug || slugify(form.title),
          excerpt: form.excerpt || null,
          imageUrl: form.imageUrl || null,
          author: form.author || null,
          active: true,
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
    await fetch(`/api/admin/blog/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !active }),
    });
    router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("Məqaləni silmək istəyirsiniz?")) return;
    await fetch(`/api/admin/blog/${id}`, { method: "DELETE" });
    router.refresh();
  }

  const field =
    "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none focus:ring-2 focus:ring-brand-teal/30";

  return (
    <div>
      <button
        onClick={() => setShowForm((v) => !v)}
        className="mb-6 rounded-lg bg-brand-navy px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-teal"
      >
        {showForm ? "Bağla" : "+ Yeni məqalə"}
      </button>

      {showForm && (
        <form onSubmit={create} className="mb-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Başlıq *</label>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={field} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Slug (URL)</label>
              <input value={form.slug} placeholder={slugify(form.title) || "avtomatik"} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={field} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Qısa təsvir (excerpt)</label>
            <input value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} className={field} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Şəkil URL</label>
              <input value={form.imageUrl} placeholder="/images/... və ya https://..." onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className={field} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Müəllif</label>
              <input value={form.author} placeholder="Yumaq Komandası" onChange={(e) => setForm({ ...form, author: e.target.value })} className={field} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Məqalə mətni * (boş sətir = yeni abzas)</label>
            <textarea required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={8} className={field} />
          </div>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <button disabled={saving} className="rounded-lg bg-brand-teal px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
            {saving ? "Saxlanılır…" : "Yayımla"}
          </button>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Məqalə</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Əməliyyat</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {posts.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3">
                  <div className="font-medium text-brand-navy">{p.title}</div>
                  {p.excerpt && <div className="text-xs text-slate-500 line-clamp-1">{p.excerpt}</div>}
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">/blog/{p.slug}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggle(p.id, p.active)}
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${p.active ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}
                  >
                    {p.active ? "Aktiv" : "Deaktiv"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => remove(p.id)} className="text-xs font-medium text-red-600 hover:underline">Sil</button>
                </td>
              </tr>
            ))}
            {posts.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-400">Hələ məqalə yoxdur.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
