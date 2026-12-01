/**
 * CRM üçün groomer-ləri və onların login hesablarını yaradır.
 * Hər groomer-ə AdminUser (role="groomer") yaradılır ki, öz rezervlərini görsün.
 * İstifadə: env DATABASE_URL="<supabase>" npx tsx scripts/seed-groomers.mts
 */
import bcrypt from "bcryptjs";
import { db } from "../src/prisma/db.ts";

const GROOMERS = [
  { name: "Solmaz Babayeva", email: "solmaz@yumaq.az" },
  { name: "İntizar Hacıyeva", email: "intizar@yumaq.az" },
];

const DEFAULT_PASSWORD = process.env.GROOMER_PASSWORD || "yumaq2026";

async function main() {
  for (let i = 0; i < GROOMERS.length; i++) {
    const g = GROOMERS[i];
    let groomer = await db.orm.public.Groomer.where({ email: g.email }).first();
    if (!groomer) {
      groomer = await db.orm.public.Groomer.create({
        name: g.name,
        email: g.email,
        color: i === 0 ? "#0e7a7d" : "#f07c24",
        order: i,
      });
      console.log(`+ groomer: ${g.name}`);
    } else {
      console.log(`= groomer mövcuddur: ${g.name}`);
    }

    // Groomer üçün login hesabı (AdminUser role=groomer)
    let acct = await db.orm.public.AdminUser.where({ email: g.email }).first();
    if (!acct) {
      const hash = await bcrypt.hash(DEFAULT_PASSWORD, 12);
      await db.orm.public.AdminUser.create({
        email: g.email,
        password: hash,
        name: g.name,
        role: "groomer",
        groomerId: groomer.id,
      });
      console.log(`+ groomer login: ${g.email} / ${DEFAULT_PASSWORD}`);
    } else {
      console.log(`= groomer login mövcuddur: ${g.email}`);
    }
  }

  const all = await db.orm.public.Groomer.all();
  console.log(`\n✔ ${all.length} groomer bazada:`, all.map((g) => g.name).join(", "));
  await db.close();
}

await main();
