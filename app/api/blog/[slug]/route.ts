import { NextRequest } from 'next/server';
import { jsonError, jsonOk } from '@/lib/api-response';
import { queryBlogBySlug } from '@/lib/demo-service';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const result = queryBlogBySlug(slug);
  if (!result.success) return jsonError(result.message, 404);
  return jsonOk(result);
}
