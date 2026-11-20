import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/prisma/db";
import { requireAdmin } from "@/lib/admin-guard";

const patchSchema = z.object({
  active: z.boolean().optional(),
  name: z.string().min(2).optional(),
  price: z.string().optional().nullable(),
  durationMin: z.number().int().positive().optional().nullable(),
  order: z.number().int().optional(),
  description: z.string().optional().nullable(),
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
    await db.orm.public.Service.where({ id }).update(parsed.data as never);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/admin/services] PATCH uğursuz:", error);
    return NextResponse.json({ error: "Yenilənə bilmədi." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  const { id } = await params;

  try {
    await db.orm.public.Service.where({ id }).delete();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/admin/services] DELETE uğursuz:", error);
    return NextResponse.json({ error: "Silinə bilmədi." }, { status: 500 });
  }
}
