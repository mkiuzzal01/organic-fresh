import { jsonOk } from '@/lib/api-response';
import { querySections } from '@/lib/demo-service';

export async function GET() {
  return jsonOk(querySections());
}
