import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/prisma/db";
import { ServiceManager } from "@/components/admin/service-manager";

export const instant = false;

export default async function AdminServicesPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const rows = await db.orm.public.Service.all();

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand-navy">Xidmətlər</h1>
      <p className="mt-1 mb-8 text-sm text-slate-500">Xidmətləri, qiymətləri və müddətləri idarə edin.</p>
      <ServiceManager rows={rows} />
    </div>
  );
}
