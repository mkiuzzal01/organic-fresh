import { NextRequest } from 'next/server';
import { jsonOk, requireAdmin } from '@/lib/api-response';
import { getDemoDb } from '@/lib/demo-db';

export async function GET(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;

  const db = getDemoDb();
  const orders = [...db.orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return jsonOk({ success: true, message: 'Admin orders retrieved', data: orders });
}
