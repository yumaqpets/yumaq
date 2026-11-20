import { RESERVE_URL } from "@/lib/site";

type Service = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: string | null;
  durationMin: number | null;
};

export function ServicesSection({ services }: { services: Service[] }) {
  return (
    <section id="xidmetler" className="bg-white py-20">
      <div className="mx-auto max-w-[1200px] px-5">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-teal">
            Xidmətlər
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-brand-navy sm:text-4xl">
            Heyvanınıza uyğun xidmətlər
          </h2>
          <p className="mt-4 text-base leading-relaxed text-brand-navy/60">
            Bütün xidmətlər sertifikatlı qrumerlər tərəfindən, heyvanınızın rahatlığı ön planda
            olmaqla göstərilir.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <article
              key={service.id}
              className="flex flex-col rounded-3xl border border-brand-navy/8 bg-brand-sand p-7 transition hover:border-brand-teal/40 hover:shadow-lg"
            >
              <h3 className="text-xl font-bold text-brand-navy">{service.name}</h3>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
                {service.price && (
                  <span className="rounded-full bg-brand-navy px-3 py-1 font-semibold text-white">
                    {Number(service.price).toFixed(0)} AZN-dən
                  </span>
                )}
                {service.durationMin && (
                  <span className="text-brand-navy/55">{service.durationMin} dəq</span>
                )}
              </div>

              {service.description && (
                <p className="mt-5 flex-1 text-sm leading-relaxed text-brand-navy/65">
                  {service.description}
                </p>
              )}

              {/* Rezerv düyməsi xarici platformaya gedir — daxili səhifə yoxdur. */}
              <a
                href={RESERVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 text-sm font-semibold text-brand-orange transition hover:underline"
              >
                Bu xidməti rezerv et ›
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
