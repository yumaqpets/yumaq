"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { LayoutDashboard, Scissors, Image as ImageIcon, MessageSquare, Newspaper, LogOut, CalendarDays } from "lucide-react";

const links = [
  { href: "/admin", label: "İdarə paneli", icon: LayoutDashboard },
  { href: "/admin/calendar", label: "Təqvim", icon: CalendarDays },
  { href: "/admin/services", label: "Xidmətlər", icon: Scissors },
  { href: "/admin/blog", label: "Blog", icon: Newspaper },
  { href: "/admin/gallery", label: "Qalereya", icon: ImageIcon },
  { href: "/admin/messages", label: "Mesajlar", icon: MessageSquare },
];

export function AdminNav({ email, role = "admin" }: { email: string; role?: string }) {
  const pathname = usePathname();
  const router = useRouter();

  // Groomer yalnız öz təqvimini görür
  const visible = role === "groomer"
    ? [{ href: "/admin/calendar", label: "Təqvim", icon: CalendarDays }]
    : links;

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/admin" className="text-lg font-bold text-brand-navy">
            Yumaq <span className="text-brand-orange">Admin</span>
          </Link>
          <nav className="hidden items-center gap-1 sm:flex">
            {visible.map((l) => {
              const active = pathname === l.href;
              const Icon = l.icon;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-brand-mist text-brand-navy"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {l.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-slate-500 md:block">{email}</span>
          <button
            onClick={() => signOut({ callbackUrl: "/admin/login" })}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
          >
            <LogOut className="h-4 w-4" />
            Çıxış
          </button>
        </div>
      </div>
    </header>
  );
}
