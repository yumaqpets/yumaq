/**
 * RU "Pet barber" blog yazısının seoTitle və seoDescription sahələrini yeniləyir.
 * Hədəf sorğu: "как называется парикмахерская для животных".
 *
 * Niyə skript: blog tərcümələri repo-da deyil, verilənlər bazasındadır (BlogPostTranslation).
 *
 * İstifadə:
 *   npx tsx scripts/patch-ru-pet-barber-meta.mts           # DRY-RUN (default): köhnə/yeni dəyəri göstərir
 *   npx tsx scripts/patch-ru-pet-barber-meta.mts --apply   # bazaya yazır
 *
 * Təhlükəsizlik: yalnız slug="pet-barber-nedir-groomingden-ferqi" + locale="ru" tərcüməsinin
 * seoTitle və seoDescription sahələrinə toxunur; idempotentdir; başqa heç nəyi dəyişmir.
 */
import { db } from "../src/prisma/db.ts";

const SLUG = "pet-barber-nedir-groomingden-ferqi";
const LOCALE = "ru";
export const SEO_TITLE = "Как называется парикмахерская для животных? | Yumaq";
export const SEO_DESCRIPTION =
  "Парикмахерская для животных — это груминг-салон, а мастер — грумер. Чем pet barber отличается от груминга и как выбрать салон в Баку.";

async function main() {
  const apply = process.argv.includes("--apply");
  const post = await db.orm.public.BlogPost.where({ slug: SLUG }).first();
  if (!post) {
    console.error(`! Yazı tapılmadı: ${SLUG}`);
    await db.close();
    process.exit(1);
  }
  const tr = await db.orm.public.BlogPostTranslation.where({ postId: post.id, locale: LOCALE }).first();
  if (!tr) {
    console.error(`! ${LOCALE} tərcüməsi tapılmadı: ${SLUG}`);
    await db.close();
    process.exit(1);
  }
  console.log("köhnə seoTitle      :", tr.seoTitle);
  console.log("yeni  seoTitle      :", SEO_TITLE, `(${SEO_TITLE.length})`);
  console.log("köhnə seoDescription:", tr.seoDescription);
  console.log("yeni  seoDescription:", SEO_DESCRIPTION, `(${SEO_DESCRIPTION.length})`);
  if (tr.seoTitle === SEO_TITLE && tr.seoDescription === SEO_DESCRIPTION) {
    console.log("= Artıq yenilənib, dəyişiklik yoxdur.");
  } else if (!apply) {
    console.log("\nDRY-RUN: heç nə yazılmadı (yazmaq üçün --apply).");
  } else {
    await db.orm.public.BlogPostTranslation.where({ id: tr.id }).update({
      seoTitle: SEO_TITLE,
      seoDescription: SEO_DESCRIPTION,
    });
    console.log(`+ Yeniləndi: ${SLUG} (${LOCALE})`);
  }
  await db.close();
}

if (process.argv[1]?.endsWith("patch-ru-pet-barber-meta.mts")) await main();
