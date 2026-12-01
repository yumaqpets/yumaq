import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/prisma/db";
import { requireAdmin } from "@/lib/admin-guard";

const patchSchema = z.object({
  active: z.boolean().optional(),
  title: z.string().min(2).optional(),
  slug: z.string().min(1).optional(),
  excerpt: z.string().optional().nullable(),
  content: z.string().optional(),
  imageUrl: z.string().optional().nullable(),
  author: z.string().optional().nullable(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Məlumatlar düzgün deyil." }, { status: 400 });
  }
  try {
    await db.orm.public.BlogPost.where({ id }).update(parsed.data as never);
    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    console.error("[api/admin/blog] PATCH uğursuz:", error);
    return NextResponse.json({ error: "Yenilənə bilmədi." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  const { id } = await params;
  try {
    await db.orm.public.BlogPost.where({ id }).delete();
    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    console.error("[api/admin/blog] DELETE uğursuz:", error);
    return NextResponse.json({ error: "Silinə bilmədi." }, { status: 500 });
  }
}
