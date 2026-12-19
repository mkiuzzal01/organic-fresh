import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireAdmin, revalidateStorefront } from '@/lib/api-response';
import { updateDemoDb } from '@/lib/demo-db';
import { hydrateSection } from '@/lib/demo-service';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = requireAdmin(req);
  if (error) return error;

  const { id } = await context.params;
  try {
    const body = (await req.json()) as {
      title?: string;
      subTitle?: string;
      description?: string;
      status?: 'active' | 'inactive';
      productIds?: string[];
    };

    const updated = updateDemoDb((db) => {
      const sec = db.sections.find((s) => s._id === id);
      if (!sec) return null;

      if (body.title !== undefined) sec.title = body.title.trim();
      if (body.subTitle !== undefined) sec.subTitle = body.subTitle.trim();
      if (body.description !== undefined) sec.description = body.description.trim();
      if (body.status !== undefined) sec.status = body.status;
      if (Array.isArray(body.productIds)) sec.productIds = body.productIds;
      sec.updatedAt = new Date().toISOString();

      return { ...hydrateSection(sec, db), productIds: sec.productIds };
    });

    if (!updated) return jsonError('Section not found', 404);

    revalidateStorefront();
    return jsonOk({ success: true, message: 'Section updated', data: updated });
  } catch {
    return jsonError('Invalid section update payload', 400);
  }
}
