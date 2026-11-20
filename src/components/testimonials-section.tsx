type Testimonial = {
  id: string;
  name: string;
  role: string | null;
  content: string;
  rating: number;
};

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <section id="reyler" className="bg-brand-mist py-20">
      <div className="mx-auto max-w-[1200px] px-5">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-teal">
            Sahiblərin sevgisi
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-brand-navy sm:text-4xl">
            Müştərilərimiz nə deyir?
          </h2>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {testimonials.map((item) => (
            <blockquote
              key={item.id}
              className="flex flex-col rounded-3xl bg-white p-7 shadow-sm"
            >
              <div className="flex gap-1 text-brand-orange" aria-label={`${item.rating} / 5`}>
                {Array.from({ length: item.rating }).map((_, i) => (
                  <span key={i} aria-hidden="true">
                    ★
                  </span>
                ))}
              </div>

              <p className="mt-5 flex-1 text-sm leading-relaxed text-brand-navy/75">
                {item.content}
              </p>

              <footer className="mt-7 flex items-center gap-3 border-t border-brand-navy/8 pt-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-teal text-sm font-bold text-white">
                  {initials(item.name)}
                </span>
                <span>
                  <cite className="block text-sm font-semibold not-italic text-brand-navy">
                    {item.name}
                  </cite>
                  {item.role && (
                    <span className="block text-xs text-brand-navy/55">{item.role}</span>
                  )}
                </span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
