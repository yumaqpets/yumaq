import { NextResponse } from "next/server";
import { getAppointmentsForDate, getAvailableSlots, getGroomers } from "@/lib/crm";
import { db } from "@/prisma/db";

/** GET /api/crm/slots?date=YYYY-MM-DD&serviceId=... — hər groomerə görə boş slotlar */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") ?? "";
  const serviceId = searchParams.get("serviceId") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Yanlış tarix." }, { status: 400 });
  }
  const groomers = await getGroomers();
  const service = serviceId
    ? await db.orm.public.Service.where({ id: serviceId, active: true }).first().catch(() => null)
    : null;
  const slots = await getAvailableSlots(date, groomers);
  return NextResponse.json({ ok: true, slots, service: service ? { name: service.name } : null });
}
