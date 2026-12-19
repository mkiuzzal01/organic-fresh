import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireAdmin } from '@/lib/api-response';
import { updateDemoDb } from '@/lib/demo-db';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error, user: currentAdmin } = requireAdmin(req);
  if (error) return error;

  const { id } = await context.params;
  try {
    const body = (await req.json()) as { status?: string; role?: string };

    if (currentAdmin?.userId === id && body.status === 'inactive') {
      return jsonError('You cannot deactivate your own active admin session', 400);
    }

    const updated = updateDemoDb((db) => {
      const target = db.users.find((u) => !u.isDeleted && u._id === id);
      if (!target) return null;

      if (body.status && ['active', 'inactive'].includes(body.status)) {
        target.status = body.status;
      }
      if (body.role && ['user', 'admin'].includes(body.role)) {
        target.role = body.role;
      }
      target.updatedAt = new Date().toISOString();

      const { passwordHash: _ph, ...safe } = target;
      void _ph;
      return safe;
    });

    if (!updated) return jsonError('User not found', 404);
    return jsonOk({ success: true, message: 'User updated', data: updated });
  } catch {
    return jsonError('Invalid user update payload', 400);
  }
}
