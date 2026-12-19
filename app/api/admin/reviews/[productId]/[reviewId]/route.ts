import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireAdmin, revalidateStorefront } from '@/lib/api-response';
import { updateDemoDb } from '@/lib/demo-db';

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ productId: string; reviewId: string }> }
) {
  const { error } = requireAdmin(req);
  if (error) return error;

  const { productId, reviewId } = await context.params;

  const removed = updateDemoDb((db) => {
    const product = db.products.find((p) => !p.isDeleted && p._id === productId);
    if (!product) return false;
    const before = product.reviews.length;
    product.reviews = product.reviews.filter((r) => r.id !== reviewId);
    return product.reviews.length < before;
  });

  if (!removed) return jsonError('Review not found', 404);

  revalidateStorefront();
  return jsonOk({ success: true, message: 'Review deleted', data: null });
}
