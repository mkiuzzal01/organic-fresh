import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireAdmin, revalidateStorefront } from '@/lib/api-response';
import { getDemoDb, updateDemoDb } from '@/lib/demo-db';
import { slugify } from '@/lib/demo-service';
import type { TBlog } from '@/app/redux/types/TBlog';

export async function GET(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;

  const db = getDemoDb();
  const blogs = [...db.blogs].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return jsonOk({ success: true, message: 'Admin blogs retrieved', data: blogs });
}

export async function POST(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;

  try {
    const body = (await req.json()) as Partial<TBlog>;
    const title = (body.title || '').trim();
    if (!title) return jsonError('Blog title is required', 400);

    const created = updateDemoDb((db) => {
      const id = `blog-${Date.now()}`;
      const baseSlug = slugify(body.slug || title) || id;
      const slugExists = db.blogs.some((b) => b.slug === baseSlug);
      const slug = slugExists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

      const blog: TBlog = {
        _id: id,
        title,
        slug,
        description: (body.description || '').trim() || title,
        content: (body.content || '').trim() || (body.description || title).trim(),
        thumbnail: (body.thumbnail || '').trim() || '/images/blogs/farm-to-table.svg',
        category: (body.category || 'Organic Living').trim(),
        createdAt: new Date().toISOString(),
      };

      db.blogs.unshift(blog);
      return blog;
    });

    revalidateStorefront();
    return jsonOk({ success: true, message: 'Blog created', data: created }, 201);
  } catch {
    return jsonError('Invalid blog payload', 400);
  }
}
