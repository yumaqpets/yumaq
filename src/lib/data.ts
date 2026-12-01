import { connection } from "next/server";
import { db } from "@/prisma/db";

export type ServiceRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: string | null;
  durationMin: number | null;
  order: number;
};

export type GalleryRow = {
  id: string;
  title: string | null;
  imageUrl: string;
  order: number;
};

export type TestimonialRow = {
  id: string;
  name: string;
  role: string | null;
  content: string;
  rating: number;
  order: number;
};

export type SettingsRow = {
  key: string;
  value: string | null;
};

export type BlogRow = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  imageUrl: string | null;
  author: string | null;
  publishedAt: string;
};

/**
 * Bazadan oxuma köməkçiləri.
 *
 * Hər oxuma `connection()` ilə başlayır: Next.js 16-nın Cache Components
 * rejimində bu, məzmunun build zamanı deyil, hər istək anında bazadan
 * oxunmasını təmin edir. Hər funksiya xəta halında boş nəticə qaytarır ki,
 * baza əlçatan olmadıqda səhifə yenə də render olunsun.
 */
export async function getServices(): Promise<ServiceRow[]> {
  await connection();
  try {
    const rows = await db.orm.public.Service.where({ active: true }).all();
    return rows
      .map((r) => ({
        id: r.id,
        name: r.name,
        slug: r.slug,
        description: r.description,
        price: r.price,
        durationMin: r.durationMin,
        order: r.order,
      }))
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    console.error("[data] getServices uğursuz:", error);
    return [];
  }
}

export async function getGallery(): Promise<GalleryRow[]> {
  await connection();
  try {
    const rows = await db.orm.public.Gallery.where({ active: true }).all();
    return rows
      .map((r) => ({ id: r.id, title: r.title, imageUrl: r.imageUrl, order: r.order }))
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    console.error("[data] getGallery uğursuz:", error);
    return [];
  }
}

export async function getTestimonials(): Promise<TestimonialRow[]> {
  await connection();
  try {
    const rows = await db.orm.public.Testimonial.where({ active: true }).all();
    return rows
      .map((r) => ({
        id: r.id,
        name: r.name,
        role: r.role,
        content: r.content,
        rating: r.rating,
        order: r.order,
      }))
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    console.error("[data] getTestimonials uğursuz:", error);
    return [];
  }
}

export async function getBlogPosts(locale = "az"): Promise<BlogRow[]> {
  await connection();
  try {
    const rows = await db.orm.public.BlogPost.where({ active: true }).all();
    // Tərcümələri çəkib locale-a görə birləşdirək (az → əsas content).
    let trs: Record<string, any> = {};
    let translations: { postId: string; locale: string; title: string; excerpt: string | null; content: string }[] = [];
    try {
      translations = await db.orm.public.BlogPostTranslation.all();
    } catch {
      translations = [];
    }
    if (locale !== "az" && translations.length) {
      trs = Object.fromEntries(
        translations.filter((t) => t.locale === locale && (t as { content?: string }).content)
          .map((t) => [t.postId, t as any]),
      );
    }
    return rows
      .map((r) => {
        const tr = locale !== "az" ? trs[r.id] : undefined;
        return {
          id: r.id,
          title: tr?.title ?? r.title,
          slug: r.slug,
          excerpt: tr?.excerpt ?? r.excerpt,
          imageUrl: r.imageUrl,
          author: r.author,
          publishedAt: r.publishedAt.toString(),
        };
      })
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  } catch (error) {
    console.error("[data] getBlogPosts uğursuz:", error);
    return [];
  }
}

export async function getBlogPost(slug: string, locale = "az") {
  await connection();
  try {
    const r = await db.orm.public.BlogPost.where({ slug, active: true }).first();
    if (!r) return null;
    // EN/RU üçün tərcüməni tap
    let tr: { title?: string; excerpt?: string | null; content?: string; seoTitle?: string | null; seoDescription?: string | null } | undefined;
    if (locale !== "az") {
      try {
        const found = await db.orm.public.BlogPostTranslation.where({ postId: r.id, locale }).first();
        if (found?.content) tr = found;
      } catch {
        tr = undefined;
      }
    }
    return {
      id: r.id,
      title: tr?.title ?? r.title,
      slug: r.slug,
      excerpt: tr?.excerpt ?? r.excerpt,
      content: (tr?.content as string) ?? r.content,
      imageUrl: r.imageUrl,
      author: r.author,
      publishedAt: r.publishedAt.toString(),
      seoTitle: tr?.seoTitle ?? r.seoTitle,
      seoDescription: tr?.seoDescription ?? r.seoDescription,
    };
  } catch (error) {
    console.error("[data] getBlogPost uğursuz:", error);
    return null;
  }
}

export async function getSettings(): Promise<Record<string, string>> {
  await connection();
  try {
    const rows = await db.orm.public.Settings.select("key", "value").all();
    return Object.fromEntries(
      rows.filter((r) => r.value !== null).map((r) => [r.key, r.value as string]),
    );
  } catch (error) {
    console.error("[data] getSettings uğursuz:", error);
    return {};
  }
}
