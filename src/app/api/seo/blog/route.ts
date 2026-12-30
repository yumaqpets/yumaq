import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/prisma/db";
import { checkSeoToken } from "@/lib/seo-token";

/**
 * SEO blog API — yalnız blog yazılarının yaradılması/yenilənməsi (silmə YOXDUR).
 * Auth: `Authorization: Bearer <SEO_ADMIN_TOKEN>` (Netlify env-də saxlanır).
 *
 *  GET  /api/seo/blog            → slug, aktivlik və mövcud dillərin siyahısı (məzmun yox)
 *  POST /api/seo/blog            → bir dil üçün upsert; `dryRun: true` yazmadan nəticəni göstərir
 *
 * Qayda: yeni slug əvvəl burada yaradılır, sonra kod PR-ında BLOG_SLUGS-a əlavə olunur.
 */
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const bodySchema = z.object({
  slug: z.string().regex(SLUG_RE, "slug yalnız kiçik hərf, rəqəm və tire ola bilər").max(120),
  locale: z.enum(["az", "en", "ru"]),
  title: z.string().min(2).max(200).optional(),
  excerpt: z.string().max(600).nullable().optional(),
  content: z.string().min(1).max(100_000).optional(),
  seoTitle: z.string().max(120).nullable().optional(),
  seoDescription: z.string().max(320).nullable().optional(),
  // yalnız az (əsas yazı) üçün:
  imageUrl: z.string().max(500).nullable().optional(),
  author: z.string().max(120).nullable().optional(),
  active: z.boolean().optional(),
  dryRun: z.boolean().optional().default(false),
});

function guard(request: Request) {
  const r = checkSeoToken(request);
  if (r === "disabled") return NextResponse.json({ error: "SEO API söndürülüb." }, { status: 503 });
  if (r === "denied") return NextResponse.json({ error: "İcazə yoxdur." }, { status: 401 });
  return null;
}

function pick<T extends Record<string, unknown>>(obj: T, keys: (keyof T)[]) {
  const out: Record<string, unknown> = {};
  for (const k of keys) if (obj[k] !== undefined) out[k as string] = obj[k];
  return out;
}

export async function GET(request: Request) {
  const blocked = guard(request);
  if (blocked) return blocked;
  const posts = await db.orm.public.BlogPost.all();
  const translations = await db.orm.public.BlogPostTranslation.all();
  return NextResponse.json({
    posts: posts.map((p) => ({
      slug: p.slug,
      active: p.active,
      title: p.title,
      seoTitle: p.seoTitle ?? null,
      locales: ["az", ...translations.filter((t) => t.postId === p.id).map((t) => t.locale)],
    })),
  });
}

export async function POST(request: Request) {
  const blocked = guard(request);
  if (blocked) return blocked;

  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Məlumatlar düzgün deyil." }, { status: 400 });
  }
  const { slug, locale, dryRun, ...fields } = parsed.data;

  try {
    const post = await db.orm.public.BlogPost.where({ slug }).first();
    let action: string;

    if (locale === "az") {
      if (!post) {
        if (!fields.title || !fields.content) {
          return NextResponse.json({ error: "Yeni yazı üçün title və content tələb olunur." }, { status: 400 });
        }
        action = "az:create";
        if (!dryRun) {
          await db.orm.public.BlogPost.create({
            slug,
            ...pick(fields, ["title", "excerpt", "content", "seoTitle", "seoDescription", "imageUrl", "author", "active"]),
          } as never);
        }
      } else {
        action = "az:update";
        const data = pick(fields, ["title", "excerpt", "content", "seoTitle", "seoDescription", "imageUrl", "author", "active"]);
        if (!dryRun && Object.keys(data).length) {
          await db.orm.public.BlogPost.where({ id: post.id }).update(data as never);
        }
      }
    } else {
      if (!post) {
        return NextResponse.json({ error: "Əvvəl az (əsas) yazı yaradılmalıdır." }, { status: 400 });
      }
      const existing = await db.orm.public.BlogPostTranslation.where({ postId: post.id, locale }).first();
      const data = pick(fields, ["title", "excerpt", "content", "seoTitle", "seoDescription"]);
      if (!existing) {
        if (!fields.title || !fields.content) {
          return NextResponse.json({ error: "Yeni tərcümə üçün title və content tələb olunur." }, { status: 400 });
        }
        action = `${locale}:create`;
        if (!dryRun) {
          await db.orm.public.BlogPostTranslation.create({ postId: post.id, locale, ...data } as never);
        }
      } else {
        action = `${locale}:update`;
        if (!dryRun && Object.keys(data).length) {
          await db.orm.public.BlogPostTranslation.where({ id: existing.id }).update(data as never);
        }
      }
    }

    if (!dryRun) {
      const prefix = locale === "az" ? "" : `/${locale}`;
      revalidatePath(`${prefix}/blog/${slug}`);
      revalidatePath(`${prefix}/blog`);
    }
    return NextResponse.json({ ok: true, dryRun, action, slug, locale, fields: Object.keys(fields) });
  } catch (error: unknown) {
    console.error("[api/seo/blog] POST uğursuz:", error);
    return NextResponse.json({ error: "Əməliyyat uğursuz oldu." }, { status: 500 });
  }
}
