import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireAdmin, revalidateStorefront } from '@/lib/api-response';
import { getDemoDb, updateDemoDb } from '@/lib/demo-db';
import { slugify } from '@/lib/demo-service';
import type { TCategory } from '@/app/redux/types/TCategory';

export async function GET(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;

  const db = getDemoDb();
  const categories = [...db.categories].sort((a, b) => a.serial - b.serial);
  return jsonOk({ success: true, message: 'Admin categories retrieved', data: categories });
}

export async function POST(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;

  try {
    const body = (await req.json()) as Partial<TCategory>;
    const name = (body.name || '').trim();
    if (!name) return jsonError('Category name is required', 400);

    const created = updateDemoDb((db) => {
      const slug = slugify(body.slug || name) || `cat-${Date.now()}`;
      const exists = db.categories.some((c) => c.slug === slug);
      const finalSlug = exists ? `${slug}-${Date.now().toString().slice(-3)}` : slug;

      const cat: TCategory = {
        _id: `cat-${Date.now()}`,
        name,
        slug: finalSlug,
        image: (body.image || '').trim() || '/images/categories/fruits.svg',
        serial: Number(body.serial ?? db.categories.length + 1),
        productCount: 0,
      };
      db.categories.push(cat);
      return cat;
    });

    revalidateStorefront();
    return jsonOk({ success: true, message: 'Category created', data: created }, 201);
  } catch {
    return jsonError('Invalid category payload', 400);
  }
}
