import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireAdmin, revalidateStorefront } from '@/lib/api-response';
import { updateDemoDb } from '@/lib/demo-db';
import { slugify } from '@/lib/demo-service';
import type { DemoProductRecord } from '@/lib/demo-seed';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = requireAdmin(req);
  if (error) return error;

  const { id } = await context.params;

  try {
    const body = (await req.json()) as Partial<DemoProductRecord>;

    const updated = updateDemoDb((db) => {
      const product = db.products.find((p) => !p.isDeleted && p._id === id);
      if (!product) return null;

      if (body.name !== undefined) product.name = body.name.trim();
      if (body.code !== undefined) product.code = body.code.trim();
      if (body.slug !== undefined && body.slug.trim()) {
        const candidate = slugify(body.slug) || product.slug;
        const duplicate = db.products.some(
          (p) => !p.isDeleted && p._id !== id && p.slug === candidate
        );
        product.slug = duplicate ? `${candidate}-${Date.now().toString().slice(-4)}` : candidate;
      }
      if (body.price !== undefined) product.price = Number(body.price);
      if (body.discount_price !== undefined) product.discount_price = Number(body.discount_price);
      if (body.stock !== undefined) {
        product.stock = Math.max(0, Number(body.stock));
        product.is_stockout = product.stock <= 0;
      }
      if (body.short_description !== undefined) product.short_description = body.short_description;
      if (body.description !== undefined) product.description = body.description;
      if (body.thumbnail !== undefined && body.thumbnail.trim()) {
        product.thumbnail = body.thumbnail.trim();
        product.images = [product.thumbnail];
      }
      if (body.mainCategorySlug || body.mainCategory) {
        const cat = db.categories.find(
          (c) =>
            c.slug === body.mainCategorySlug ||
            c.name.toLowerCase() === (body.mainCategory || '').toLowerCase()
        );
        if (cat) {
          product.mainCategory = cat.name;
          product.mainCategorySlug = cat.slug;
          product.category = cat.name;
        }
      }
      if (body.is_featured !== undefined) product.is_featured = Boolean(body.is_featured);
      if (body.is_active !== undefined) product.is_active = Boolean(body.is_active);
      product.updatedAt = new Date().toISOString();

      return product;
    });

    if (!updated) return jsonError('Product not found', 404);

    revalidateStorefront();
    return jsonOk({ success: true, message: 'Product updated', data: updated });
  } catch {
    return jsonError('Invalid product update payload', 400);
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
    const product = db.products.find((p) => !p.isDeleted && p._id === id);
    if (!product) return false;
    product.isDeleted = true;
    product.updatedAt = new Date().toISOString();
    for (const sec of db.sections) {
      sec.productIds = sec.productIds.filter((pid) => pid !== id);
    }
    return true;
  });

  if (!deleted) return jsonError('Product not found', 404);

  revalidateStorefront();
  return jsonOk({ success: true, message: 'Product deleted', data: null });
}
