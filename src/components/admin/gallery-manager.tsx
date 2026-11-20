"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Row = {
  id: string;
  title: string | null;
  imageUrl: string;
  category: string | null;
  order: number;
  active: boolean;
};

export function GalleryManager({ items }: { items: Row[] }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [category, setCategory] = useState("");
  const [err, setErr] = useState<string | null>(null);

  async function create(ev: React.FormEvent) {
    ev.preventDefault();
    setErr(null);
    try {
      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title || null,
          imageUrl,
          category: category || null,
          order: items.length + 1,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setErr(d.error ?? "Xəta baş verdi.");
      } else {
        setTitle(""); setImageUrl(""); setCategory(""); setShowForm(false);
        router.refresh();
      }
    } catch {
      setErr("Xəta baş verdi.");
    }
  }

  async function remove(id: string) {
    if (!confirm("Şəkli silmək istəyirsiniz?")) return;
    await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div>
      <button
        onClick={() => setShowForm((v) => !v)}
        className="mb-6 rounded-lg bg-brand-navy px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-teal"
      >
        {showForm ? "Bağla" : "+ Şəkil əlavə et"}
      </button>

      {showForm && (
        <form onSubmit={create} className="mb-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Şəkil URL *</label>
            <input required value={imageUrl} onChange={(e) => setImageUrl(e.target.value)}
              placeholder="/images/gallery-1.svg" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Başlıq</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Kateqoriya</label>
              <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="baxım, kəsim…" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <button className="rounded-lg bg-brand-teal px-4 py-2 text-sm font-semibold text-white">Saxla</button>
        </form>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.id} className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.imageUrl} alt={item.title ?? "Qalereya"} className="aspect-square w-full object-cover" />
            <div className="flex items-center justify-between p-2">
              <span className="truncate text-xs font-medium text-slate-600">{item.title ?? "Şəkil"}</span>
              <button onClick={() => remove(item.id)} className="text-xs font-medium text-red-600 hover:underline">Sil</button>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <p className="col-span-full py-8 text-center text-sm text-slate-400">Qalereya boşdur.</p>
        )}
      </div>
    </div>
  );
}
