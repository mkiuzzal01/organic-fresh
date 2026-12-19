import { NextRequest } from 'next/server';
import { jsonOk } from '@/lib/api-response';
import { queryBlogs } from '@/lib/demo-service';

export async function GET(req: NextRequest) {
  return jsonOk(queryBlogs(req.nextUrl.searchParams));
}
