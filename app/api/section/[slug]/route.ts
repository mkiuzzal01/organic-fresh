import { NextRequest } from 'next/server';
import { jsonError, jsonOk } from '@/lib/api-response';
import { querySectionByIdOrSlug } from '@/lib/demo-service';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const result = querySectionByIdOrSlug(slug);
  if (!result.success) return jsonError(result.message, 404);
  return jsonOk(result);
}
