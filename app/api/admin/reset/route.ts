import { NextRequest } from 'next/server';
import { jsonOk, requireAdmin, revalidateStorefront } from '@/lib/api-response';
import { resetDemoDb } from '@/lib/demo-db';

export async function POST(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;

  resetDemoDb();
  revalidateStorefront();

  return jsonOk({
    success: true,
    message: 'Demo database reset to initial state',
    data: null,
  });
}
