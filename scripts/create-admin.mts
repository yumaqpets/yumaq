/**
 * İlk admin istifadəçisini yaradır (əgər mövcud deyilsə).
 * Şifrə bcrypt ilə hash edilir. İstifadə: npx tsx scripts/create-admin.mts
 */
import bcrypt from "bcryptjs";
import { db } from "../src/prisma/db.ts";

const email = process.env.ADMIN_EMAIL || "admin@yumaq.az";
const password = process.env.ADMIN_PASSWORD || "admin123";
const name = process.env.ADMIN_NAME || "Yumaq Admin";

async function main() {
  const existing = await db.orm.public.AdminUser.where({ email }).first();
  if (existing) {
    console.log(`= Admin mövcuddur: ${email}`);
    await db.close();
    return;
  }
  const hash = await bcrypt.hash(password, 12);
  await db.orm.public.AdminUser.create({ email, password: hash, name });
  console.log(`+ Admin yaradıldı: ${email}`);
  await db.close();
}

await main();
