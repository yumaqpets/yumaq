/**
 * RU "Pet barber" blog yazısına bir H2 bölməsi əlavə edir:
 *   "Как называется парикмахерская для животных?"
 *
 * Niyə skript: blog yazıları (və EN/RU tərcümələri) repo-da deyil, verilənlər bazasındadır
 * (BlogPost / BlogPostTranslation). Bu dəyişiklik kod PR-ı ilə edilə bilmir.
 *
 * İstifadə:
 *   npx tsx scripts/patch-ru-pet-barber-h2.mts           # DRY-RUN (default): yalnız nəyin dəyişəcəyini göstərir
 *   npx tsx scripts/patch-ru-pet-barber-h2.mts --apply   # bazaya yazır
 *
 * Təhlükəsizlik:
 *  - yalnız slug="pet-barber-nedir-groomingden-ferqi" + locale="ru" tərcüməsinə toxunur;
 *  - idempotentdir (başlıq artıq varsa heç nə etmir);
 *  - "## Что такое груминг?" başlığı tapılmasa heç nə yazmır və xəta ilə çıxır;
 *  - başqa sahələrə (title, seoTitle, FAQ və s.) toxunmur.
 */
import { db } from "../src/prisma/db.ts";

const SLUG = "pet-barber-nedir-groomingden-ferqi";
const LOCALE = "ru";
const HEADING = "## Как называется парикмахерская для животных?";
const ANCHOR = /^## Что такое груминг\?\s*$/m;

export const SECTION = `${HEADING}

Обычно такое место называют **груминг-салоном** (салоном груминга), а специалиста, который стрижёт собак и кошек, — **грумером**. Выражение «pet barber» («парикмахер для животных») неформальное и чаще подчёркивает именно стрижку. Если вы ищете, где подстричь собаку или кошку, ищите груминг-салон: там помимо стрижки делают мытьё, расчёсывание, уход за когтями и ушами.

`;

/** Чистая функция: вставляет раздел перед "## Что такое груминг?". Возвращает null, если уже есть или нет якоря. */
export function insertSection(content: string): { status: "inserted" | "exists" | "no-anchor"; content: string } {
  if (content.includes(HEADING)) return { status: "exists", content };
  const m = ANCHOR.exec(content);
  if (!m) return { status: "no-anchor", content };
  return { status: "inserted", content: content.slice(0, m.index) + SECTION + content.slice(m.index) };
}

async function main() {
  const apply = process.argv.includes("--apply");
  const post = await db.orm.public.BlogPost.where({ slug: SLUG }).first();
  if (!post) {
    console.error(`! Yazı tapılmadı: ${SLUG}`);
    await db.close();
    process.exit(1);
  }
  const tr = await db.orm.public.BlogPostTranslation.where({ postId: post.id, locale: LOCALE }).first();
  if (!tr?.content) {
    console.error(`! ${LOCALE} tərcüməsi tapılmadı: ${SLUG}`);
    await db.close();
    process.exit(1);
  }
  const res = insertSection(tr.content);
  if (res.status === "exists") {
    console.log("= Bölmə artıq var, dəyişiklik yoxdur.");
  } else if (res.status === "no-anchor") {
    console.error('! "## Что такое груминг?" başlığı tapılmadı, heç nə yazılmadı.');
    await db.close();
    process.exit(1);
  } else if (!apply) {
    console.log("DRY-RUN: bölmə əlavə olunacaq (yazmaq üçün --apply). Əlavə olunan mətn:\n");
    console.log(SECTION);
  } else {
    await db.orm.public.BlogPostTranslation.where({ id: tr.id }).update({ content: res.content });
    console.log(`+ Yeniləndi: ${SLUG} (${LOCALE})`);
  }
  await db.close();
}

if (process.argv[1]?.endsWith("patch-ru-pet-barber-h2.mts")) await main();
