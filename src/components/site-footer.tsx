import { NAV_LINKS, site } from "@/lib/site";
import { ReserveButton } from "@/components/reserve-button";
import { ContactForm } from "@/components/contact-form";

export function SiteFooter({ settings }: { settings: Record<string, string> }) {
  return (
    <footer id="elaqe" className="bg-brand-navy text-white">
      <div className="mx-auto max-w-[1200px] px-5 py-20">
        <div className="grid gap-14 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-teal">
              Əlaqə
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Salona gəlin
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-white/70">
              Sualınız var? Formu doldurun və ya birbaşa zəng edin — komandamız tez cavab verir.
            </p>

            <dl className="mt-10 grid gap-6 sm:grid-cols-2">
              {settings.address && (
                <div>
                  <dt className="text-xs uppercase tracking-wide text-white/50">Ünvan</dt>
                  <dd className="mt-1 text-sm text-white/85">{settings.address}</dd>
                </div>
              )}
              {settings.phone && (
                <div>
                  <dt className="text-xs uppercase tracking-wide text-white/50">Telefon</dt>
                  <dd className="mt-1 text-sm text-white/85">
                    <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="hover:underline">
                      {settings.phone}
                    </a>
                  </dd>
                </div>
              )}
              {settings.email && (
                <div>
                  <dt className="text-xs uppercase tracking-wide text-white/50">E-poçt</dt>
                  <dd className="mt-1 text-sm text-white/85">
                    <a href={`mailto:${settings.email}`} className="hover:underline">
                      {settings.email}
                    </a>
                  </dd>
                </div>
              )}
              {settings.hours && (
                <div>
                  <dt className="text-xs uppercase tracking-wide text-white/50">İş saatları</dt>
                  <dd className="mt-1 text-sm text-white/85">{settings.hours}</dd>
                </div>
              )}
            </dl>

            <div className="mt-10">
              <ReserveButton variant="band" label="Rezerv Et" />
            </div>
          </div>

          <div className="rounded-3xl bg-white p-7">
            <ContactForm />
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-6 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-lg font-bold">
            {site.brand.slice(0, -1)}
            <span className="text-brand-teal">.</span>
          </p>
          <ul className="flex flex-wrap items-center gap-6">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="text-sm text-white/60 transition hover:text-white">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="text-xs text-white/45">
            © {new Date().getFullYear()} {site.name}. Bütün hüquqlar qorunur.
          </p>
        </div>
      </div>
    </footer>
  );
}
