/**
 * Runtime smoke testi — Prisma 8 ORM-in real bazaya yazıb-oxuduğunu yoxlayır.
 * İstifadə: npx tsx scripts/smoke-db.mts
 */
import { db } from "../src/prisma/db.ts";

const stamp = Date.now();

const service = await db.orm.public.Service.create({
  name: "Tam yuma + kəsim",
  slug: `tam-yuma-kesim-${stamp}`,
  description: "Yuma, fen, qulaq təmizliyi və tam kəsim.",
  price: "45.00",
  durationMin: 90,
});

console.log("✔ Service yaradıldı:", service.id, service.name, service.price);

const services = await db.orm.public.Service.select(
  "id",
  "name",
  "slug",
  "price",
  "active",
  "createdAt",
).all();

console.log(`✔ Cəmi xidmət sayı: ${services.length}`);
console.log("  ilk sətir:", services[0]);

const appointment = await db.orm.public.Appointment.create({
  name: "Test Müştəri",
  email: `test+${stamp}@example.com`,
  phone: "+994501112233",
  petName: "Boncuk",
  petType: "it",
  serviceId: service.id,
  date: new Date(),
  timeSlot: "10:00",
});

console.log(
  "✔ Appointment yaradıldı:",
  appointment.id,
  "status =",
  appointment.status,
  "source =",
  appointment.source,
);

const found = await db.orm.public.Appointment.where({
  email: `test+${stamp}@example.com`,
}).first();

console.log("✔ Geri oxundu:", found?.id === appointment.id ? "uyğundur" : "UYĞUN DEYİL");

const contacts = await db.orm.public.Contact.select("id").all();
console.log(`✔ Contact cədvəli əlçatandır (${contacts.length} sətir)`);

await db.close();
console.log("\n✔ Smoke test keçdi.");
