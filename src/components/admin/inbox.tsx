"use client";

import { useRouter } from "next/navigation";

type Row = { id: string; name: string; email: string; phone: string | null; message: string; read: boolean; createdAt: string };

export function Inbox({ messages }: { messages: Row[] }) {
  const router = useRouter();

  async function markRead(id: string) {
    await fetch(`/api/admin/messages/${id}`, { method: "PATCH" });
    router.refresh();
  }
  async function remove(id: string) {
    if (!confirm("Mesajı silmək istəyirsiniz?")) return;
    await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {messages.map((m) => (
        <div key={m.id} className={`rounded-2xl border bg-white p-5 ${m.read ? "border-slate-200" : "border-brand-teal/50"}`}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className={`mt-1 inline-block h-2.5 w-2.5 shrink-0 rounded-full ${m.read ? "bg-slate-300" : "bg-brand-orange"}`} />
              <div>
                <p className="font-medium text-brand-navy">{m.name}</p>
                <p className="text-sm text-slate-500">
                  {m.email}
                  {m.phone ? ` · ${m.phone}` : ""}
                </p>
              </div>
            </div>
            <span className="shrink-0 text-xs text-slate-400">{new Date(m.createdAt).toLocaleString("az-AZ")}</span>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">{m.message}</p>
          <div className="mt-3 flex items-center gap-4">
            {!m.read && (
              <button onClick={() => markRead(m.id)} className="text-xs font-medium text-brand-teal hover:underline">
                Oxunmuş işarələ
              </button>
            )}
            <button onClick={() => remove(m.id)} className="text-xs font-medium text-red-600 hover:underline">
              Sil
            </button>
          </div>
        </div>
      ))}
      {messages.length === 0 && (
        <p className="py-8 text-center text-sm text-slate-400">Heç bir mesaj yoxdur.</p>
      )}
    </div>
  );
}
