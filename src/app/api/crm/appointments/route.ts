import { NextResponse } from "next/server";
import { createAppointment } from "@/lib/crm";
import { db } from "@/prisma/db";
import { sendConfirmTemplate } from "@/lib/whatsapp";

/** POST /api/crm/appointments — onlayn rezerv yaratma (24/7, publit). */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Məlumatlar çatışmır." }, { status: 400 });

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const petName = String(body.petName ?? "").trim();
  const petType = String(body.petType ?? "").trim();
  const groomerId = String(body.groomerId ?? "");
  const serviceId = String(body.serviceId ?? "");
  const date = String(body.date ?? "");
  const timeSlot = String(body.timeSlot ?? "");
  const notes = String(body.notes ?? "").trim();

  if (name.length < 2) return NextResponse.json({ error: "Zəhmət olmasa adınızı daxil edin." }, { status: 400 });
  if (!email.includes("@")) return NextResponse.json({ error: "Düzgün e-poçt daxil edin." }, { status: 400 });
  if (!phone) return NextResponse.json({ error: "WhatsApp xatırlatması üçün telefon nömrənizi daxil edin." }, { status: 400 });
  if (!groomerId || !serviceId) return NextResponse.json({ error: "Groomer və xidmət seçin." }, { status: 400 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(timeSlot)) {
    return NextResponse.json({ error: "Yanlış tarix və ya vaxt." }, { status: 400 });
  }

  // Xidmət mövcuddurmu?
  const service = await db.orm.public.Service.where({ id: serviceId, active: true }).first().catch(() => null);
  if (!service) return NextResponse.json({ error: "Xidmət tapılmadı." }, { status: 400 });

  const result = await createAppointment({
    name,
    email,
    phone,
    petName,
    petType,
    groomerId,
    serviceId,
    date,
    timeSlot,
    notes,
    status: "pending",
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }

  // Rezervdən dərhal sonra avtomatik WhatsApp təsdiqi (Meta-approved template; xəta rezervi pozmur)
  try {
    // Groomer + xidmət adlarını çək (parametrlər üçün)
    let groomerName = "";
    let serviceName = service.name ?? "";
    try {
      const groomer = await db.orm.public.Groomer.where({ id: groomerId }).first().catch(() => null);
      groomerName = groomer?.name ?? "";
    } catch (e) {
      console.warn("[api/crm/appointments] groomer adı alınmadı:", e);
    }
    const dParts = date.split("-");
    const dateAz = `${dParts[2]}.${dParts[1]}.${dParts[0]}`;
    Promise.resolve(
      sendConfirmTemplate(phone, {
        name,
        groomer: groomerName,
        service: serviceName,
        datetime: `${dateAz}, ${timeSlot}`,
      }),
    )
      .then((r) => {
        if (!r.ok) console.warn("[api/crm/appointments] təsdiq şablonu göndərilmədi:", r.error);
      })
      .catch((e) => console.warn("[api/crm/appointments] təsdiq xətası:", e));
  } catch (e) {
    console.warn("[api/crm/appointments] təsdiq blok:", e);
  }

  return NextResponse.json({ ok: true, id: result.id }, { status: 201 });
}
