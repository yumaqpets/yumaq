import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/prisma/db";
import { GalleryManager } from "@/components/admin/gallery-manager";

export const instant = false;

export default async function AdminGalleryPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const rows = await db.orm.public.Gallery.all();

  const items = rows.map((r) => ({
    id: r.id,
    title: r.title,
    imageUrl: r.imageUrl,
    category: r.category,
    order: r.order,
    active: r.active,
  }));

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand-navy">Qalereya</h1>
      <p className="mt-1 mb-8 text-sm text-slate-500">Saytın qalereya bölməsində göstərilən şəkilləri idarə edin.</p>
      <GalleryManager items={items} />
    </div>
  );
}
