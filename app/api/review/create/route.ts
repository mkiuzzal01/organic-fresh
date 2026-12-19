import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { jsonError, jsonOk, revalidateStorefront } from '@/lib/api-response';
import { updateDemoDb } from '@/lib/demo-db';

export async function POST(req: NextRequest) {
  const auth = getAuthUser(req);
  if (!auth) {
    return jsonError('Please login to submit a review', 401);
  }

  try {
    const body = (await req.json()) as {
      product?: string;
      rating?: number;
      comment?: string;
    };

    if (!body.product || !body.comment?.trim()) {
      return jsonError('Product ID and review comment are required', 400);
    }

    const rating = Math.min(5, Math.max(1, Number(body.rating || 5)));

    const created = updateDemoDb((db) => {
      const product = db.products.find((p) => !p.isDeleted && p._id === body.product);
      if (!product) return null;

      const user = db.users.find((u) => u._id === auth.userId);
      const reviewerName = user ? `${user.firstName} ${user.lastName}` : 'Organic Customer';

      const review = {
        id: `rev-${Date.now()}`,
        productId: product._id,
        userId: auth.userId,
        name: reviewerName,
        rating,
        comment: body.comment!.trim(),
        date: new Date().toISOString().slice(0, 10),
      };

      product.reviews.unshift(review);
      product.updatedAt = new Date().toISOString();
      return review;
    });

    if (!created) {
      return jsonError('Product not found', 404);
    }

    revalidateStorefront();

    return jsonOk(
      {
        success: true,
        message: 'Review submitted successfully!',
        data: created,
      },
      201
    );
  } catch {
    return jsonError('Failed to submit review', 400);
  }
}
