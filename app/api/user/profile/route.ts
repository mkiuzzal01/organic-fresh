import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/api-response';
import { getDemoDb } from '@/lib/demo-db';

export async function GET(req: NextRequest) {
  const auth = getAuthUser(req);
  if (!auth) return jsonError('Unauthorized', 401);

  const db = getDemoDb();
  const user = db.users.find((u) => !u.isDeleted && u._id === auth.userId);
  if (!user) return jsonError('User not found', 404);

  const orders = db.orders
    .filter((o) => o.userId === user._id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const reviews = db.products.flatMap((p) =>
    p.reviews.filter((r) => r.userId === user._id)
  );

  const { passwordHash: _ph, verificationToken: _vt, otpCode: _otp, resetToken: _rt, ...safeUser } =
    user;
  void _ph;
  void _vt;
  void _otp;
  void _rt;

  return jsonOk({
    success: true,
    message: 'Profile retrieved successfully',
    data: {
      ...safeUser,
      orders,
      reviews,
    },
  });
}
