import { site } from "@/lib/site";

const WHATSAPP_MSG = encodeURIComponent(
  "Salam! Yumaq grooming salonu ilə əlaqə saxlayıram.",
);

/**
 * Sabit (fixed) WhatsApp düyməsi — sağ aşağı kənarda yerləşir və
 * scroll etdikcə brauzer viewport-ilə birlikdə hərəkət edir (position: fixed
 * səbəbindən, scroll etsən də həmişə ekranda qalır).
 *
 * Klikdə WhatsApp-a birbaşa keçid (wa.me) — istifadəçinin tələbi.
 */
export function WhatsAppFloater() {
  const href = `${site.whatsappUrl}?text=${WHATSAPP_MSG}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp ilə əlaqə"
      title="WhatsApp ilə əlaqə"
      className="fixed bottom-5 right-5 z-[90] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-110 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]/60 focus-visible:ring-offset-2"
    >
      {/* WhatsApp loqosu (SVG) */}
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.1-.198.05-.371-.025-.52-.074-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
        <path d="M12.045 1.118a10.936 10.936 0 0 0-9.47 16.34L1 23l5.631-1.551a10.94 10.94 0 0 0 5.414 1.38h.005c6.032 0 10.94-4.91 10.942-10.943.002-2.924-1.136-5.673-3.204-7.741a10.86 10.86 0 0 0-7.743-3.027zm6.276 17.743a9.096 9.096 0 0 1-4.613 1.257h-.004a9.04 9.04 0 0 1-4.606-1.256l-.329-.195-3.342.92.92-3.258-.214-.34a9.079 9.079 0 0 1-1.393-4.845c0-5.015 4.083-9.097 9.1-9.097a9.04 9.04 0 0 1 6.429 2.662 9.04 9.04 0 0 1 2.669 6.437c-.002 5.015-4.083 9.096-9.098 9.096z"/>
      </svg>
    </a>
  );
}
