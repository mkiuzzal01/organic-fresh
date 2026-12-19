import { NextRequest } from 'next/server';
import { jsonOk } from '@/lib/api-response';
import { queryShopProducts } from '@/lib/demo-service';

export async function GET(req: NextRequest) {
  return jsonOk(queryShopProducts(req.nextUrl.searchParams));
}
