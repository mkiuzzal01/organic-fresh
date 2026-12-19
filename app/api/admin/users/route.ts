import { NextRequest } from 'next/server';
import { jsonOk, requireAdmin } from '@/lib/api-response';
import { getDemoDb } from '@/lib/demo-db';

export async function GET(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;

  const db = getDemoDb();
  const users = db.users
    .filter((u) => !u.isDeleted)
    .map(({ passwordHash: _ph, verificationToken: _vt, otpCode: _otp, resetToken: _rt, ...u }) => {
      void _ph;
      void _vt;
      void _otp;
      void _rt;
      return {
        ...u,
        orderCount: db.orders.filter((o) => o.userId === u._id).length,
      };
    });

  const reviews = db.products
    .filter((p) => !p.isDeleted)
    .flatMap((p) =>
      p.reviews.map((r) => ({
        ...r,
        productName: p.name,
        productSlug: p.slug,
      }))
    );

  return jsonOk({
    success: true,
    message: 'Admin users and reviews retrieved',
    data: { users, reviews },
  });
}
