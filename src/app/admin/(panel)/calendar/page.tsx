import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getGroomers, getAppointmentsForDate } from "@/lib/crm";
import { CalendarView } from "@/components/crm/calendar-view";

export const instant = false;

function todayStr(): string {
  const d = new Date();
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60 * 1000).toISOString().slice(0, 10);
}

export default async function AdminCalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/admin/login");
  const role = session.user.role ?? "admin";
  const groomerId = session.user.groomerId;

  const sp = await searchParams;
  const today = todayStr();
  const date = sp.date && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : today;

  const [groomers, appts] = await Promise.all([getGroomers(), getAppointmentsForDate(date)]);

  // Groomer yalnız öz rezervlərini görür
  const visible = role === "groomer"
    ? groomers.filter((g) => g.id === groomerId)
    : groomers;
  let list = appts;
  if (role === "groomer" && groomerId) list = appts.filter((a) => a.groomerId === groomerId);

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand-navy">Təqvim</h1>
      <p className="mt-1 text-sm text-slate-500">
        {role === "groomer" ? "Öz rezervləriniz" : "Komanda təqvimi"} — günlük görünüş
      </p>
      <div className="mt-6">
        <CalendarView
          initialDate={date}
          today={today}
          groomers={visible}
          appointments={list.map((a) => ({
            id: a.id, name: a.name, email: a.email, phone: a.phone,
            petName: a.petName, timeSlot: a.timeSlot, status: a.status, notes: a.notes,
            groomerId: a.groomerId,
          }))}
          role={role}
        />
      </div>
    </div>
  );
}
