import { db } from "../src/prisma/db.ts";

const ITEMS = [
  { title: "Tam baxım — Pudel", imageUrl: "/images/work-1-poodle.jpg", category: "tam baxım", order: 1 },
  { title: "Yumor kəsimi — Pomeranian", imageUrl: "/images/work-2-pomeranian.jpg", category: "kəsim", order: 2 },
  { title: "İşimiz #3", imageUrl: "/images/work-3.jpg", category: "baxım", order: 3 },
  { title: "İşimiz #4", imageUrl: "/images/work-4.jpg", category: "baxım", order: 4 },
  { title: "İşimiz #5", imageUrl: "/images/work-5.jpg", category: "baxım", order: 5 },
];

async function main() {
  for (const it of ITEMS) {
    // eyni şəkildirsə? baxmaq üçün mövcud gallery-ni yoxla
    const existing = await db.orm.public.Gallery.where({ imageUrl: it.imageUrl }).first();
    if (existing) {
      console.log(`= artıq var: ${it.imageUrl}`);
      continue;
    }
    await db.orm.public.Gallery.create(it);
    console.log(`+ əlavə edildi: ${it.title}`);
  }
  await db.close();
}

await main();
