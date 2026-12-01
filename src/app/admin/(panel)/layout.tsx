import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { AdminNav } from "@/components/admin/admin-nav";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  // Fail-closed: session yoxdursa (hər hansı xəta daxil) login-ə yönləndir
  let session = null;
  try {
    session = await getServerSession(authOptions);
  } catch {
    redirect("/admin/login");
  }
  if (!session?.user) redirect("/admin/login");

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminNav email={session.user.email ?? ""} role={session.user.role ?? "admin"} />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
