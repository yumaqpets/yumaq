import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/prisma/db";

/** PATCH /api/admin/appointments/[id] — status dəyiş (admin və ya öz rezervinin groomer-i). */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Giriş tələb olunur." }, { status: 401 });

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const status = String(body?.status ?? "");

  const okStatus = ["pending", "confirmed", "completed", "cancelled"].includes(status);
  if (!okStatus) return NextResponse.json({ error: "Yanlış status." }, { status: 400 });

  const appt = await db.orm.public.Appointment.where({ id }).first().catch(() => null);
  if (!appt) return NextResponse.json({ error: "Rezerv tapılmadı." }, { status: 404 });

  // Groomer yalnız öz rezervini dəyişə bilər
  const role = session.user.role ?? "admin";
  if (role === "groomer") {
    if (!session.user.groomerId || session.user.groomerId !== appt.groomerId) {
      return NextResponse.json({ error: "İcazə yoxdur." }, { status: 403 });
    }
  }

  await db.orm.public.Appointment.where({ id }).update({ status } as any).catch(() => null);
  return NextResponse.json({ ok: true });
}
