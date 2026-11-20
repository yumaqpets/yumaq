import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/prisma/db";
import { requireAdmin } from "@/lib/admin-guard";

const serviceSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(1),
  description: z.string().optional().nullable(),
  price: z.string().optional().nullable(),
  durationMin: z.number().int().positive().optional().nullable(),
  active: z.boolean().optional().default(true),
  order: z.number().int().optional().default(0),
});

export async function POST(request: Request) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;

  const body = await request.json().catch(() => null);
  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Məlumatlar düzgün deyil." }, { status: 400 });
  }

  try {
    const created = await db.orm.public.Service.create(parsed.data as never);
    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (error) {
    console.error("[api/admin/services] POST uğursuz:", error);
    return NextResponse.json({ error: "Xidmət əlavə oluna bilmədi." }, { status: 500 });
  }
}

export async function GET() {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  const rows = await db.orm.public.Service.all();
  return NextResponse.json(rows);
}
