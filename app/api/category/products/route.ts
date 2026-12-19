import { NextRequest } from 'next/server';
import { jsonOk } from '@/lib/api-response';
import { queryCategoryProducts } from '@/lib/demo-service';

export async function GET(req: NextRequest) {
  return jsonOk(queryCategoryProducts(req.nextUrl.searchParams));
}
