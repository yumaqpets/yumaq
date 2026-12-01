import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";

/** Admin API marşrutlarını qoruyur — yalnız role="admin" olanlar. Qaytarılmış JSON icazəsiz girişi rədd edir. */
export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Giriş tələb olunur." }, { status: 401 });
  }
  if ((session.user.role ?? "admin") !== "admin") {
    return NextResponse.json({ error: "Bu əməliyyat üçün icazə yoxdur." }, { status: 403 });
  }
  return null;
}
