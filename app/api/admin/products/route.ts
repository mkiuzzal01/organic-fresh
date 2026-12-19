import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireAdmin, revalidateStorefront } from '@/lib/api-response';
import { getDemoDb, updateDemoDb } from '@/lib/demo-db';
import { slugify } from '@/lib/demo-service';
import type { DemoProductRecord } from '@/lib/demo-seed';

export async function GET(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;

  const db = getDemoDb();
  const products = db.products
    .filter((p) => !p.isDeleted)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return jsonOk({
    success: true,
    message: 'Admin products retrieved',
    data: products,
  });
}

export async function POST(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;

  try {
    const body = (await req.json()) as Partial<DemoProductRecord> & {
      mainCategorySlug?: string;
    };

    const name = (body.name || '').trim();
    if (!name || body.price === undefined) {
      return jsonError('Product name and price are required', 400);
    }

    const now = new Date().toISOString();
    const created = updateDemoDb((db) => {
      const cat =
        db.categories.find(
          (c) =>
            c.slug === body.mainCategorySlug ||
            c.name.toLowerCase() === (body.mainCategory || '').toLowerCase()
        ) || db.categories[0];

      const id = `prod-${Date.now()}`;
      const baseSlug = slugify(body.slug || name) || id;
      const slugExists = db.products.some((p) => p.slug === baseSlug && !p.isDeleted);
      const slug = slugExists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
      const stock = Math.max(0, Number(body.stock ?? 25));

      const product: DemoProductRecord = {
        _id: id,
        id,
        name,
        code: (body.code || `ORG-${Date.now().toString().slice(-5)}`).trim(),
        slug,
        mainCategory: cat ? cat.name : body.mainCategory || 'Fresh Fruits',
        mainCategorySlug: cat ? cat.slug : slugify(body.mainCategory || 'fresh-fruits'),
        category: cat ? cat.name : body.category || 'Fresh Fruits',
        productCost: Number(body.productCost ?? Math.round(Number(body.price) * 0.7)),
        price: Number(body.price),
        discount_price: Number(body.discount_price ?? 0),
        taxMethod: 'exclusive',
        short_description:
          (body.short_description || '').trim() || `Fresh organic ${name} sourced directly from local farms.`,
        description:
          (body.description || '').trim() ||
          `<p>${(body.short_description || name).trim()} — certified organic and harvested fresh.</p>`,
        thumbnail: (body.thumbnail || '').trim() || '/images/products/apple.svg',
        images: body.images?.length
          ? body.images
          : [(body.thumbnail || '').trim() || '/images/products/apple.svg'],
        tags: body.tags?.length ? body.tags : ['organic', 'fresh'],
        stock,
        quantity: 1,
        folder: 'products',
        is_available: true,
        is_featured: Boolean(body.is_featured ?? true),
        is_active: body.is_active ?? true,
        isDeleted: false,
        is_stockout: stock <= 0,
        total_sale: 0,
        rating: 5,
        reviewCount: 0,
        total_reviews: 0,
        reviews: [],
        variants: [],
        hasVariants: false,
        meta_title: name,
        meta_description: (body.short_description || name).trim(),
        meta_keywords: ['organic'],
        faq: [],
        createdAt: now,
        updatedAt: now,
        __v: 0,
      };

      db.products.unshift(product);
      return product;
    });

    revalidateStorefront();
    return jsonOk({ success: true, message: 'Product created', data: created }, 201);
  } catch {
    return jsonError('Invalid product payload', 400);
  }
}
