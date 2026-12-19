import { NextRequest } from 'next/server';
import { jsonError, jsonOk } from '@/lib/api-response';
import { queryProductById } from '@/lib/demo-service';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const result = queryProductById(id);
  if (!result.success) return jsonError(result.message, 404);
  return jsonOk(result);
}
