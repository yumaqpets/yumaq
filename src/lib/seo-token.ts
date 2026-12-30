import { timingSafeEqual, createHash } from "node:crypto";

/**
 * SEO API üçün token yoxlaması (Authorization: Bearer <SEO_ADMIN_TOKEN>).
 * - Token env-də yoxdursa və ya 32 simvoldan qısadırsa endpoint bağlıdır (503).
 * - Müqayisə sabit-zamanlıdır (hash üzərində), uzunluq sızmır.
 */
export function checkSeoToken(request: Request): "ok" | "disabled" | "denied" {
  const expected = process.env.SEO_ADMIN_TOKEN;
  if (!expected || expected.length < 32) return "disabled";
  const header = request.headers.get("authorization") ?? "";
  const given = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b) ? "ok" : "denied";
}
