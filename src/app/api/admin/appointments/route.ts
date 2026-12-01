import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAppointmentsForDate, getGroomers } from "@/lib/crm";

/** GET /api/admin/appointments?date=YYYY-MM-DD — təqvim üçün günün rezervləri. */
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Giriş tələb olunur." }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Yanlış tarix." }, { status: 400 });
  }

  const groomers = await getGroomers();
  // Groomer rolu yalnız öz rezervlərini görür
  const role = session.user.role ?? "admin";
  const groomerId = session.user.groomerId;

  let appts = await getAppointmentsForDate(date);
  if (role === "groomer" && groomerId) {
    appts = appts.filter((a) => a.groomerId === groomerId);
  }

  const groomersAllowed = role === "groomer"
    ? groomers.filter((g) => g.id === groomerId)
    : groomers;

  return NextResponse.json({ ok: true, groomers: groomersAllowed, appointments: appts });
}
