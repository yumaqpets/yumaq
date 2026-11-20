import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/prisma/db";
import { Inbox } from "@/components/admin/inbox";

export const instant = false;

export default async function AdminMessagesPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const all = await db.orm.public.Contact.all();
  const messages = all
    .map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      phone: r.phone,
      message: r.message,
      read: r.read,
      createdAt: r.createdAt.toString(),
    }))
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand-navy">Mesajlar</h1>
      <p className="mt-1 mb-8 text-sm text-slate-500">Saytdakı əlaqə formasından gələn mesajlar.</p>
      <Inbox messages={messages} />
    </div>
  );
}
