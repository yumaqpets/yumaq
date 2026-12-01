import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/prisma/db";
import { requireAdmin } from "@/lib/admin-guard";

const blogSchema = z.object({
  title: z.string().min(2),
  slug: z.string().min(1),
  excerpt: z.string().optional().nullable(),
  content: z.string().optional().default(""),
  imageUrl: z.string().optional().nullable(),
  author: z.string().optional().nullable(),
  active: z.boolean().optional().default(true),
});

export async function POST(request: Request) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  const body = await request.json().catch(() => null);
  const parsed = blogSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Məlumatlar düzgün deyil." }, { status: 400 });
  }
  try {
    const created = await db.orm.public.BlogPost.create(parsed.data as never);
    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (error: unknown) {
    console.error("[api/admin/blog] POST uğursuz:", error);
    return NextResponse.json({ error: "Məqalə yaradıla bilmədi." }, { status: 500 });
  }
}

export async function GET() {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  const rows = await db.orm.public.BlogPost.all();
  return NextResponse.json(rows);
}
