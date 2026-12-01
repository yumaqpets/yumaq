import type { ReactNode } from "react";
import { headers } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import { GoogleTagManager } from "@next/third-parties/google";
import type { Metadata } from "next";
import { WhatsAppFloater } from "@/components/whatsapp-floater";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

// Google Tag Manager — GTM-M269KVKV
// Bu, yeganə analytics quraşdırıdır; GA kodu GTM konteynerinin içində idarə olunur.
const GTM_ID = "GTM-M269KVKV";

// Google site-verification (Search Console) — root layout-da, bütün dillər üçün
const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://yumaqpets.az";

export const metadata: Metadata = {
  // Canonical/OG üçün mütləq əsas URL — nisbi yolları avtomatik
  // (https://yumaqpets.az/...) tam URL-ə çevirir.
  metadataBase: new URL(BASE_URL),
  verification: {
    google: "LXA0yXLhS3sS5Irco2Rx0AX3nevyJY-8l_2dIO3EUBI",
    // Meta (Facebook) Business domain təsdiqi — WhatsApp production üçün
    other: {
      "facebook-domain-verification": "4qze0rfmd2jqfxc98b2ai5iy4ivcif",
    },
  },
  // Varsayılan Open Graph + Twitter card — bütün səhifələrdə paylaşım
  // önizləməsi şəkilli olsun. Səhifələr öz generateMetadata-də bunu
  // dərin merge ilə əlavə edir (şəkil buradan qalır).
  openGraph: {
    type: "website",
    siteName: "Yumaq",
    title: "Yumaq — Bakıda it və pişik grooming salonu",
    description:
      "Bakıda it və pişik üçün peşəkar grooming salonu: yuma, saç kəsimi, dırnaq və qulaq baxımı.",
    url: BASE_URL,
    images: [
      {
        url: "/images/og-cover.jpg",
        width: 1200,
        height: 630,
        alt: "Yumaq grooming salonu — Bakıda it və pişik baxımı",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yumaq — Bakıda it və pişik grooming salonu",
    description:
      "Bakıda it və pişik üçün peşəkar grooming salonu: yuma, saç kəsimi, dırnaq və qulaq baxımı.",
    images: ["/images/og-cover.jpg"],
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  // <html lang> üçün locale: middleware x-resolved-locale request header qoyur
  // (pathname-dən: / → az, /en, /ru). Fallback az.
  const hd = await headers();
  const locale = hd.get("x-resolved-locale") ?? "az";

  return (
    <html lang={locale} className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        <WhatsAppFloater />
        <GoogleTagManager gtmId={GTM_ID} />
      </body>
    </html>
  );
}
