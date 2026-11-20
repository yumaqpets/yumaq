import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";

/** Admin API marşrutlarını qoruyur. Qaytarılmış JSON istifadəçi girişi tələb edir. */
export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Giriş tələb olunur." }, { status: 401 });
  }
  return null;
}
