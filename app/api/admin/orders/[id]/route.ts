import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireAdmin, revalidateStorefront } from '@/lib/api-response';
import { updateDemoDb } from '@/lib/demo-db';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = requireAdmin(req);
  if (error) return error;

  const { id } = await context.params;
  try {
    const body = (await req.json()) as { status?: string };
    const status = (body.status || '').trim().toLowerCase();
    if (!['pending', 'processing', 'completed', 'cancelled'].includes(status)) {
      return jsonError('Invalid order status', 400);
    }

    const updated = updateDemoDb((db) => {
      const order = db.orders.find((o) => o._id === id);
      if (!order) return null;
      order.status = status;
      order.updatedAt = new Date().toISOString();
      return order;
    });

    if (!updated) return jsonError('Order not found', 404);

    revalidateStorefront();
    return jsonOk({ success: true, message: 'Order status updated', data: updated });
  } catch {
    return jsonError('Invalid order update payload', 400);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = requireAdmin(req);
  if (error) return error;

  const { id } = await context.params;
  const deleted = updateDemoDb((db) => {
    const index = db.orders.findIndex((o) => o._id === id);
    if (index === -1) return false;
    db.orders.splice(index, 1);
    return true;
  });

  if (!deleted) return jsonError('Order not found', 404);

  revalidateStorefront();
  return jsonOk({ success: true, message: 'Order deleted', data: null });
}
