import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireAdmin, revalidateStorefront } from '@/lib/api-response';
import { updateDemoDb } from '@/lib/demo-db';
import { slugify } from '@/lib/demo-service';
import type { TCategory } from '@/app/redux/types/TCategory';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = requireAdmin(req);
  if (error) return error;

  const { id } = await context.params;
  try {
    const body = (await req.json()) as Partial<TCategory>;
    const updated = updateDemoDb((db) => {
      const cat = db.categories.find((c) => c._id === id);
      if (!cat) return null;

      const oldSlug = cat.slug;
      if (body.name !== undefined) cat.name = body.name.trim();
      if (body.slug !== undefined && body.slug.trim()) {
        const candidate = slugify(body.slug) || cat.slug;
        const duplicate = db.categories.some((c) => c._id !== id && c.slug === candidate);
        cat.slug = duplicate ? `${candidate}-${Date.now().toString().slice(-3)}` : candidate;
      }
      if (body.image !== undefined && body.image.trim()) cat.image = body.image.trim();
      if (body.serial !== undefined) cat.serial = Number(body.serial);

      // Keep product category references synchronized
      for (const p of db.products) {
        if (p.mainCategorySlug === oldSlug) {
          p.mainCategory = cat.name;
          p.mainCategorySlug = cat.slug;
          p.category = cat.name;
        }
      }
      return cat;
    });

    if (!updated) return jsonError('Category not found', 404);

    revalidateStorefront();
    return jsonOk({ success: true, message: 'Category updated', data: updated });
  } catch {
    return jsonError('Invalid category update payload', 400);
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
    const index = db.categories.findIndex((c) => c._id === id);
    if (index === -1) return false;
    db.categories.splice(index, 1);
    return true;
  });

  if (!deleted) return jsonError('Category not found', 404);

  revalidateStorefront();
  return jsonOk({ success: true, message: 'Category deleted', data: null });
}
