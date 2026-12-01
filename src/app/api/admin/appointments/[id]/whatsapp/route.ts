import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/prisma/db";
import { sendConfirmTemplate, waConfigured } from "@/lib/whatsapp";

/** POST /api/admin/appointments/[id]/whatsapp — WhatsApp xatırlatması göndər (Meta-approved template ilə). */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Giriş tələb olunur." }, { status: 401 });

  const { id } = await params;
  const appt = await db.orm.public.Appointment.where({ id }).first().catch(() => null);
  if (!appt) return NextResponse.json({ error: "Rezerv tapılmadı." }, { status: 404 });

  const role = session.user.role ?? "admin";
  if (role === "groomer") {
    if (!session.user.groomerId || session.user.groomerId !== appt.groomerId) {
      return NextResponse.json({ error: "İcazə yoxdur." }, { status: 403 });
    }
  }

  if (!waConfigured()) {
    return NextResponse.json(
      { error: "WhatsApp API konfiqurasiya olunmayıb. Netlify env: WHATSAPP_ACCESS_TOKEN + WHATSAPP_PHONE_NUMBER_ID." },
      { status: 400 },
    );
  }
  if (!appt.phone) {
    return NextResponse.json({ error: "Bu rezervdə telefon yoxdur." }, { status: 400 });
  }

  // Groomer + xidmət adlarını çək (template parametrləri)
  let groomerName = "";
  try {
    if (appt.groomerId) {
      const g = await db.orm.public.Groomer.where({ id: appt.groomerId }).first().catch(() => null);
      groomerName = g?.name ?? "";
    }
  } catch (e) {
    console.warn("[api/admin/appointments] groomer adı:", e);
  }
  let serviceName = "";
  try {
    if (appt.serviceId) {
      const sv = await db.orm.public.Service.where({ id: appt.serviceId }).first().catch(() => null);
      serviceName = sv?.name ?? "";
    }
  } catch (e) {
    console.warn("[api/admin/appointments] xidmət adı:", e);
  }

  const d = appt.date instanceof Date ? appt.date : new Date(appt.date);
  const dateStr = `${String(d.getFullYear()).padStart(4, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const p = dateStr.split("-");
  const dateAz = `${p[2]}.${p[1]}.${p[0]}`;

  const result = await sendConfirmTemplate(appt.phone, {
    name: appt.name,
    groomer: groomerName,
    service: serviceName,
    datetime: `${dateAz}, ${appt.timeSlot}`,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error ?? "Göndərilə bilmədi." }, { status: 400 });
  }

  await db.orm.public.Appointment.where({ id }).update({ whatsappSentAt: new Date() }).catch(() => null);
  return NextResponse.json({ ok: true });
}
