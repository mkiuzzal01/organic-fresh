import { NextRequest } from 'next/server';
import { jsonOk } from '@/lib/api-response';
import { queryCategories } from '@/lib/demo-service';

export async function GET(req: NextRequest) {
  return jsonOk(queryCategories(req.nextUrl.searchParams));
}
