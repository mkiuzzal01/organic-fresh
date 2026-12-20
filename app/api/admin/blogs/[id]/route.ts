import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireAdmin, revalidateStorefront } from '@/lib/api-response';
import { updateDemoDb } from '@/lib/demo-db';
import { slugify } from '@/lib/demo-service';
import type { TBlog } from '@/app/redux/types/TBlog';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = requireAdmin(req);
  if (error) return error;

  const { id } = await context.params;
  try {
    const body = (await req.json()) as Partial<TBlog>;
    const updated = updateDemoDb((db) => {
      const blog = db.blogs.find((b) => b._id === id);
      if (!blog) return null;

      if (body.title !== undefined) blog.title = body.title.trim();
      if (body.slug !== undefined && body.slug.trim()) {
        const candidate = slugify(body.slug) || blog.slug;
        const duplicate = db.blogs.some((b) => b._id !== id && b.slug === candidate);
        blog.slug = duplicate ? `${candidate}-${Date.now().toString().slice(-4)}` : candidate;
      }
      if (body.description !== undefined) blog.description = body.description;
      if (body.content !== undefined) blog.content = body.content;
      if (body.thumbnail !== undefined && body.thumbnail.trim()) blog.thumbnail = body.thumbnail.trim();
      if (body.category !== undefined) blog.category = body.category.trim();

      return blog;
    });

    if (!updated) return jsonError('Blog not found', 404);

    revalidateStorefront();
    return jsonOk({ success: true, message: 'Blog updated', data: updated });
  } catch {
    return jsonError('Invalid blog update payload', 400);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = requireAdmin(req);
  if (error) return error;

  const { id } = await context.params;
  const deleted = updateDemoDb((db) => {
    const index = db.blogs.findIndex((b) => b._id === id);
    if (index === -1) return false;
    db.blogs.splice(index, 1);
    return true;
  });

  if (!deleted) return jsonError('Blog not found', 404);

  revalidateStorefront();
  return jsonOk({ success: true, message: 'Blog deleted', data: null });
}
