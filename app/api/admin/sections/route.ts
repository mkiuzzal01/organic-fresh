import { NextRequest } from 'next/server';
import { jsonOk, requireAdmin } from '@/lib/api-response';
import { getDemoDb } from '@/lib/demo-db';
import { hydrateSection } from '@/lib/demo-service';

export async function GET(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;

  const db = getDemoDb();
  const sections = db.sections.map((s) => ({
    ...hydrateSection(s, db),
    productIds: s.productIds,
  }));

  return jsonOk({
    success: true,
    message: 'Admin sections retrieved',
    data: sections,
  });
}
