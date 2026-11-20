import { NextResponse } from "next/server";
import { db } from "@/prisma/db";
import { requireAdmin } from "@/lib/admin-guard";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  const { id } = await params;
  try {
    await db.orm.public.Gallery.where({ id }).delete();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/admin/gallery] DELETE uğursuz:", error);
    return NextResponse.json({ error: "Silinə bilmədi." }, { status: 500 });
  }
}
