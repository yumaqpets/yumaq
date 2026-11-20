/**
 * Bazanın vəziyyətini göstərir (yoxlama üçün).
 * İstifadə: npx tsx scripts/db-stats.mts
 */
import { db } from "../src/prisma/db.ts";

const services = await db.orm.public.Service.select("name", "slug", "price", "order").all();
const testimonials = await db.orm.public.Testimonial.select("name", "role").all();
const gallery = await db.orm.public.Gallery.select("id").all();
const contacts = await db.orm.public.Contact.select(
  "name",
  "email",
  "phone",
  "message",
  "read",
).all();
const settings = await db.orm.public.Settings.select("key", "value").all();

console.log(`Xidmətlər (${services.length}):`);
for (const s of services.sort((a, b) => a.order - b.order)) {
  console.log(`  ${s.order}. ${s.name} — ${s.price} AZN`);
}
console.log(`\nRəylər (${testimonials.length}):`);
for (const t of testimonials) console.log(`  ${t.name} — ${t.role}`);
console.log(`\nQalereya: ${gallery.length} şəkil`);
console.log(`Parametrlər (${settings.length}): ${settings.map((s) => s.key).join(", ")}`);
console.log(`\nƏlaqə mesajları (${contacts.length}):`);
for (const c of contacts) {
  console.log(`  ${c.name} <${c.email}> ${c.phone ?? "-"} | oxundu: ${c.read}`);
  console.log(`    "${c.message.slice(0, 70)}..."`);
}

await db.close();
