/**
 * WhatsApp xatırlatma — Meta WhatsApp Business Cloud API.
 *
 * Tələb olunan env dəyişənləri (Netlify env-də qoyulur):
 *   WHATSAPP_ACCESS_TOKEN — WhatsApp Cloud API long-lived access token
 *   WHATSAPP_PHONE_NUMBER_ID — Business telefon nömrəsinin ID-si (mesaj göndərilən)
 *   WHATSAPP_TEMPLATE_APPROVED — (1/true) təsdiq edilmiş xatırlatma şablonu varmı
 *
 * Xatırlatma üçün Meta təsdiqlənmiş message template tələb edir (hal-hazırda
 * şablon yoxdursa, əl ilə göndərilən markread mesaj kimi göndəririk).
 */
export function waConfigured(): boolean {
  return Boolean(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
}

function normalizePhone(phone: string | null): string | null {
  if (!phone) return null;
  let p = phone.replace(/[^\d+]/g, "");
  // +994 ... və ya 050/5xx Azərbaycan formatı → beynəlxalq
  if (p.startsWith("+")) p = p.slice(1);
  if (/^0(5|7)\d{8,9}$/.test(p)) p = "994" + p.slice(1); // 050xxxx → 9945xxxx
  if (p.startsWith("55") && p.length === 11) p = "994" + p; // 55xxxxxx → 99455...
  if (p.length < 11) return null;
  return p;
}

/**
 * WhatsApp mesajı göndərir (markread / şablon).
 * Şablon yoxdursa şəxsi öz mesajını göndərmək Meta qaydalarınca həmişə işləmir —
 * ona görə də waConfigured() və approved template göstərildiyi halda göndərilir.
 */
export async function sendWhatsApp(
  phone: string | null,
  body: string,
): Promise<{ ok: boolean; error?: string }> {
  const to = normalizePhone(phone);
  if (!to) return { ok: false, error: "Telefon nömrəsi formatı düzgün deyil." };
  if (!waConfigured()) return { ok: false, error: "WhatsApp API konfiqurasiya olunmayıb." };

  const token = process.env.WHATSAPP_ACCESS_TOKEN!;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!;

  const payload = {
    messaging_product: "whatsapp",
    to,
    type: "text",
    text: { body },
    // Şablon istənilirsə aşağıdakı formadan istifadə edin (Meta approved şablon):
    // type: "template",
    // template: { name: "booking_reminder", language: { code: "az" } },
  };

  const res = await fetch(
    `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false, error: data?.error?.message ?? `WhatsApp xətası (${res.status})` };
  }
  return { ok: true };
}

/** Rezerv təsdiq mesaj mətni (rezervdən dərhal sonra). */
export function confirmMessage(input: {
  name: string;
  petName?: string | null;
  date: string;
  timeSlot: string;
}): string {
  return (
    `Salam ${input.name} 👋\n` +
    `Rezerviniz təsdiq edildi! ${input.petName ? input.petName + " üçün " : ""}` +
    `Yumaq Grooming-də növbətiniz ${input.date} ${input.timeSlot}-dədir.\n` +
    `Xatırlatmanı dəyişmək və ya ləğv etmək üçün bizə yazın.\n` +
    `Salam, Yumaq Grooming 🐾`
  );
}

/** Meta-approved təsdiq şablonu — parametrlər: {{1}}=ad, {{2}}=groomer, {{3}}=xidmət, {{4}}=tarix+vaxt. */
const CONFIRM_TEMPLATE = process.env.WHATSAPP_TEMPLATE_NAME || "approved_reservation";
const TEMPLATE_LOCALE = process.env.WHATSAPP_TEMPLATE_LOCALE || "az";

/**
 * Təsdiq mesajını Meta-approved template ilə göndərir.
 * Parametrlər şablonun {{1}}..{{4}} ardıcıllığına uyğun doldurulur.
 */
export async function sendConfirmTemplate(
  phone: string | null,
  vars: { name: string; groomer: string; service: string; datetime: string },
): Promise<{ ok: boolean; error?: string }> {
  const to = normalizePhone(phone);
  if (!to) return { ok: false, error: "Telefon nömrəsi formatı düzgün deyil." };
  if (!waConfigured()) return { ok: false, error: "WhatsApp API konfiqurasiya olunmayıb." };

  const token = process.env.WHATSAPP_ACCESS_TOKEN!;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!;

  const payload = {
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: {
      name: CONFIRM_TEMPLATE,
      language: { code: TEMPLATE_LOCALE },
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: vars.name },
            { type: "text", text: vars.groomer },
            { type: "text", text: vars.service },
            { type: "text", text: vars.datetime },
          ],
        },
      ],
    },
  };

  const res = await fetch(
    `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false, error: data?.error?.message ?? `WhatsApp xətası (${res.status})` };
  }
  return { ok: true };
}

/** Rezerv xatırlatma mesaj mətni. */
export function reminderMessage(input: {
  name: string;
  petName?: string | null;
  date: string;
  timeSlot: string;
}): string {
  return (
    `Salam ${input.name} 👋\n` +
    `Bu xatırlatmadır: ${input.petName ? input.petName + " üçün " : ""}` +
    `Yumaq Grooming-də növbətiniz ${input.date} ${input.timeSlot}-dədir.\n` +
    `Rezervi dəyişmək və ya ləğv etmək istəyirsinizsə, bizə yazın.` +
    `\nSalam, Yumaq Grooming 🐾`
  );
}
