import { connection } from "next/server";
import { db } from "@/prisma/db";

export type GroomerRow = { id: string; name: string; color: string | null; order: number };
export type AppointmentStatusT = "pending" | "confirmed" | "completed" | "cancelled";

export type AppointmentRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  petName: string | null;
  petType: string | null;
  groomerId: string | null;
  serviceId: string | null;
  date: string;
  timeSlot: string;
  notes: string | null;
  status: AppointmentStatusT;
  whatsappSentAt: string | null;
  createdAt: string;
};

export type ServiceForSlot = { id: string; name: string; durationMin: number | null };

/** Salon iş saatları — hər gün 11:00 – 20:00. */
export const OPEN_HOUR = 11;
export const CLOSE_HOUR = 20;
const SLOT_STEP_MIN = 30;

/** Hər gün üçün yaradıla biləcək slot başlanğıc saatları ["11:00","11:30",...] */
export function dailySlots(): string[] {
  const out: string[] = [];
  for (let i = OPEN_HOUR * 60; i < CLOSE_HOUR * 60; i += SLOT_STEP_MIN) {
    const h = Math.floor(i / 60);
    const m = i % 60;
    out.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
  }
  return out;
}

/** Aktiv groomer-ləri sırayla çəkir. */
export async function getGroomers(): Promise<GroomerRow[]> {
  await connection();
  let rows: any[] = [];
  try {
    rows = (await db.orm.public.Groomer.where({ active: true }).all()) as any;
  } catch (e) {
    console.error("[crm] getGroomers:", e);
  }
  return (rows as { id: string; name: string; color: string | null; order: number }[])
    .map((r) => ({ id: r.id, name: r.name, color: r.color, order: r.order ?? 0 }))
    .sort((a, b) => a.order - b.order);
}

/**
 * Verilən tarix (YYYY-MM-DD) üçün hər groomerə görə boş slotları hesablar.
 * Statusu pending/confirmed/completed olan bir rezerv həmin slotu tutur.
 */
export async function getAvailableSlots(
  dateStr: string,
  groomers: GroomerRow[],
): Promise<Record<string, string[]>> {
  await connection();
  const day = new Date(`${dateStr}T00:00:00`);
  let appts: any[] = [];
  try {
    appts = (await db.orm.public.Appointment.where({ date: day }).all()) as any;
  } catch (e) {
    console.error("[crm] getAvailableSlots:", e);
  }
  const busy = new Set(
    appts
      .filter((a) => ["pending", "confirmed", "completed"].includes(a.status))
      .map((a) => `${a.groomerId ?? ""}|${a.timeSlot}`),
  );

  const slots = dailySlots();
  const result: Record<string, string[]> = {};
  for (const g of groomers) {
    result[g.id] = slots.filter((s) => !busy.has(`${g.id}|${s}`));
  }
  return result;
}

/** Bir tarixin bütün rezervlərini (təqvim üçün). */
export async function getAppointmentsForDate(dateStr: string): Promise<AppointmentRow[]> {
  await connection();
  const day = new Date(`${dateStr}T00:00:00`);
  let rows: any[] = [];
  try {
    rows = (await db.orm.public.Appointment.where({ date: day }).all()) as any;
  } catch (e) {
    console.error("[crm] getAppointmentsForDate:", e);
  }
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    phone: r.phone,
    petName: r.petName,
    petType: r.petType,
    groomerId: (r.groomerId as string | null) ?? null,
    serviceId: (r.serviceId as string | null) ?? null,
    date: r.date.toString(),
    timeSlot: r.timeSlot,
    notes: r.notes,
    status: (r.status as AppointmentStatusT) ?? "pending",
    whatsappSentAt: r.whatsappSentAt?.toString() ?? null,
    createdAt: r.createdAt.toString(),
  }));
}

/** Müştəri telefonla tapır və ya yaradır (CRM). */
async function findOrCreateCustomer(input: {
  name: string;
  phone?: string | null;
  petName?: string | null;
  petType?: string | null;
}) {
  if (!input.phone) return null;
  let c: any = null;
  try {
    c = (await db.orm.public.Customer.where({ phone: input.phone }).first()) as any;
  } catch (e) {
    console.error("[crm] customer find:", e);
  }
  if (!c) {
    try {
      c = (await db.orm.public.Customer.create({
        name: input.name,
        phone: input.phone,
        petName: input.petName ?? null,
        petType: input.petType ?? null,
      })) as any;
    } catch (e) {
      console.error("[crm] customer create:", e);
    }
  }
  return c as { id: string } | null;
}

/**
 * Yeni rezerv yaradır. Eyni groomer + slot + tarixdə aktiv rezerv varsa rədd edir
 * (ikiqat rezervasiya qarşısını alır).
 */
export async function createAppointment(input: {
  name: string;
  email: string;
  phone?: string;
  petName?: string;
  petType?: string;
  groomerId: string;
  serviceId: string;
  date: string;
  timeSlot: string;
  notes?: string;
  status?: AppointmentStatusT;
}) {
  await connection();
  const day = new Date(`${input.date}T00:00:00`);
  let clash: any[] = [];
  try {
    clash = (await db.orm.public.Appointment.where({
      groomerId: input.groomerId,
      date: day,
      timeSlot: input.timeSlot,
    }).all()) as any;
  } catch (e) {
    console.error("[crm] clash:", e);
  }
  if (clash.some((a) => ["pending", "confirmed", "completed"].includes(a.status))) {
    return { ok: false, error: "Bu vaxt artıq doludur. Lütfən başqa vaxt seçin." };
  }

  const customer = await findOrCreateCustomer({
    name: input.name,
    phone: input.phone ?? null,
    petName: input.petName ?? null,
    petType: input.petType ?? null,
  });

  const created = await db.orm.public.Appointment.create({
    name: input.name,
    email: input.email,
    phone: input.phone ?? null,
    petName: input.petName ?? null,
    petType: input.petType ?? null,
    groomerId: input.groomerId,
    customerId: customer?.id ?? null,
    serviceId: input.serviceId,
    date: day,
    timeSlot: input.timeSlot,
    notes: input.notes ?? null,
    status: (input.status as AppointmentStatusT) ?? "pending",
  } as any);

  return { ok: true, id: created.id };
}

/** Müştəri CRM sorğusu — telefonla tarix. */
export async function getCustomerByPhone(phone: string) {
  await connection();
  let c: any = null;
  try {
    c = (await db.orm.public.Customer.where({ phone }).first()) as any;
  } catch (e) {
    console.error("[crm] customer find:", e);
  }
  if (!c) return null;
  let appts: any[] = [];
  try {
    appts = (await db.orm.public.Appointment.where({ customerId: c.id }).all()) as any;
  } catch (e) {
    console.error("[crm] customer appts:", e);
  }
  return {
    id: c.id,
    name: c.name,
    phone: c.phone,
    petName: c.petName as string | null,
    petType: c.petType as string | null,
    notes: c.notes as string | null,
    appointments: appts
      .map((a) => ({
        id: a.id,
        date: a.date.toString(),
        timeSlot: a.timeSlot,
        status: a.status as string,
      }))
      .sort((x, y) => (x.date < y.date ? 1 : -1)),
  };
}
