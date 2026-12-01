import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

type GalleryItem = {
  id: string;
  title: string | null;
  imageUrl: string;
};

export async function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const t = await getTranslations();
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <figure key={item.id} className="overflow-hidden rounded-2xl bg-brand-sand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.imageUrl}
            alt={item.title ?? t("gallery.title")}
            className="h-full w-full object-cover"
          />
        </figure>
      ))}
    </div>
  );
}

export async function GallerySection({ items }: { items: GalleryItem[] }) {
  const t = await getTranslations();
  const visible = items.slice(0, 5);

  return (
    <section id="qalereya" className="bg-brand-sand py-20">
      <div className="mx-auto max-w-[1200px] px-5">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-teal">
            {t("gallery.eyebrow")}
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-brand-navy sm:text-4xl">
            {t("gallery.title")}
          </h2>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <figure
              key={item.id}
              className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-md"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageUrl}
                alt={item.title ?? t("gallery.title")}
                className="aspect-[4/3] w-full object-cover"
              />
            </figure>
          ))}

          <Link
            href="/qalereya"
            className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-brand-mist text-base font-semibold text-brand-orange transition hover:bg-brand-mist/70"
          >
            {t("gallery.viewAll")} ›
          </Link>
        </div>
      </div>
    </section>
  );
}
