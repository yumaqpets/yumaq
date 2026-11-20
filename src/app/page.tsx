import { SiteHeader } from "@/components/site-header";
import { Hero } from "@/components/hero";
import { ServicesSection } from "@/components/services-section";
import { ProcessSection } from "@/components/process-section";
import { GallerySection } from "@/components/gallery";
import { TestimonialsSection } from "@/components/testimonials-section";
import { CtaBand } from "@/components/cta-band";
import { SiteFooter } from "@/components/site-footer";
import { getGallery, getServices, getSettings, getTestimonials } from "@/lib/data";

/** Məzmun bazadan idarə olunur — bloklayan (prerender olunmayan) marshrut.
 *  `instant = false` Next.js 16 Cache Components rejimində bloklamağa icazə verir. */
export const instant = false;

export default async function HomePage() {
  const [services, gallery, testimonials, settings] = await Promise.all([
    getServices(),
    getGallery(),
    getTestimonials(),
    getSettings(),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <ServicesSection services={services} />
        <ProcessSection />
        <GallerySection items={gallery} />
        <TestimonialsSection testimonials={testimonials} />
        <CtaBand />
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
