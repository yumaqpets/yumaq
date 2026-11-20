import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/prisma/db";
import { requireAdmin } from "@/lib/admin-guard";

const gallerySchema = z.object({
  title: z.string().optional().nullable(),
  imageUrl: z.string().min(1),
  category: z.string().optional().nullable(),
  order: z.number().int().optional().default(0),
});

export async function POST(request: Request) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  const body = await request.json().catch(() => null);
  const parsed = gallerySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Məlumatlar düzgün deyil." }, { status: 400 });
  }
  try {
    const created = await db.orm.public.Gallery.create(parsed.data as never);
    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (error) {
    console.error("[api/admin/gallery] POST uğursuz:", error);
    return NextResponse.json({ error: "Şəkil əlavə oluna bilmədi." }, { status: 500 });
  }
}
