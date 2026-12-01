import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/prisma/db";
import { BlogManager } from "@/components/admin/blog-manager";

export const instant = false;

export default async function AdminBlogPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;

  const rows = await db.orm.public.BlogPost.all();
  const posts = rows.map((r) => ({
    id: r.id,
    title: r.title,
    slug: r.slug,
    excerpt: r.excerpt,
    imageUrl: r.imageUrl,
    active: r.active,
  }));

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand-navy">Blog məqalələri</h1>
      <p className="mt-1 mb-8 text-sm text-slate-500">
        SEO üçün məqalələri yaradın və yayımlayın. Səhifələr avtomatik `/blog` ünvanında göstərilir.
      </p>
      <BlogManager posts={posts} />
    </div>
  );
}
