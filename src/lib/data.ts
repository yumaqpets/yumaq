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
