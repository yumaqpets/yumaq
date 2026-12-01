import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { db } from "@/prisma/db";

async function counts() {
  const [services, gallery, testimonials, unread] = await Promise.all([
    db.orm.public.Service.select("id").all(),
    db.orm.public.Gallery.select("id").all(),
    db.orm.public.Testimonial.select("id").all(),
    db.orm.public.Contact.where({ read: false }).select("id").all(),
  ]);
  return {
    services: services.length,
    gallery: gallery.length,
    testimonials: testimonials.length,
    unread: unread.length,
  };
}

export const instant = false;

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);
  // Authsız: dashboard məlumatları göstərilməsin
  if (!session?.user) return null;
  // Groomer yalnız öz təqviminə keçir
  if ((session.user.role ?? "admin") === "groomer") {
    redirect("/admin/calendar");
  }

  const c = await counts();
  const cards = [
    { label: "Xidmətlər", value: c.services, href: "/admin/services", color: "bg-brand-navy" },
    { label: "Qalereya şəkilləri", value: c.gallery, href: "/admin/gallery", color: "bg-brand-teal" },
    { label: "Müştəri rəyləri", value: c.testimonials, href: "/admin/gallery", color: "bg-brand-orange" },
    { label: "Oxunmamış mesaj", value: c.unread, href: "/admin/messages", color: "bg-slate-700" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand-navy">İdarə paneli</h1>
      <p className="mt-1 text-sm text-slate-500">
        Xoş gəlmisiniz, {session?.user?.email ?? "Admin"} 👋
      </p>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${card.color} text-white`}>
              <span className="text-lg font-bold">{card.value}</span>
            </div>
            <p className="mt-3 text-sm font-medium text-slate-600">{card.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
