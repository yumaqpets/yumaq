import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { GalleryGrid } from "@/components/gallery";
import { CtaBand } from "@/components/cta-band";
import { SiteFooter } from "@/components/site-footer";
import { getGallery, getSettings } from "@/lib/data";

/** Bloklayan marshrut — məzmun hər istəkdə bazadan oxunur. */
export const instant = false;

export const metadata: Metadata = {
  title: "Qalereya",
  description: "Yumaq qrumer salonunun işlərindən nümunələr.",
};

export default async function GalleryPage() {
  const [items, settings] = await Promise.all([getGallery(), getSettings()]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="bg-brand-sand py-16">
          <div className="mx-auto max-w-[1200px] px-5">
            <Link
              href="/"
              className="text-sm font-semibold text-brand-navy/60 transition hover:text-brand-navy"
            >
              ‹ Ana səhifə
            </Link>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-brand-teal">
              Qalereya
            </p>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-brand-navy sm:text-4xl">
              Xoşbəxt, qıvrıl-qıvrıl müştərilər
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-brand-navy/60">
              Salondan çıxan bəzi müştərilərimiz. Hər şəkil sevgi ilə görülən bir işdir.
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="mx-auto max-w-[1200px] px-5">
            {items.length > 0 ? (
              <GalleryGrid items={items} />
            ) : (
              <p className="text-sm text-brand-navy/60">Hələ şəkil əlavə edilməyib.</p>
            )}
          </div>
        </section>

        <CtaBand />
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
