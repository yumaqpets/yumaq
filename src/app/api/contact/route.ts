import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/prisma/db";

const contactSchema = z.object({
  name: z.string().min(2, "Ad ən azı 2 simvol olmalıdır."),
  email: z.email("Düzgün e-poçt daxil edin."),
  phone: z.string().optional(),
  message: z.string().min(5, "Mesaj ən azı 5 simvol olmalıdır."),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Məlumatlar düzgün deyil." },
      { status: 400 },
    );
  }

  const { name, email, phone, message } = parsed.data;

  try {
    const created = await db.orm.public.Contact.create({
      name,
      email,
      phone: phone && phone.trim() !== "" ? phone : null,
      message,
    });
    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (error) {
    console.error("[api/contact] yazma uğursuz:", error);
    return NextResponse.json({ error: "Mesaj saxlanıla bilmədi." }, { status: 500 });
  }
}
