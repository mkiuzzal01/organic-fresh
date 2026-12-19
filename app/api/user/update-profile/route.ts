import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/api-response';
import { updateDemoDb } from '@/lib/demo-db';

export async function PUT(req: NextRequest) {
  const auth = getAuthUser(req);
  if (!auth) return jsonError('Unauthorized', 401);

  try {
    const body = (await req.json()) as { firstName?: string; lastName?: string };
    const firstName = (body.firstName || '').trim();
    const lastName = (body.lastName || '').trim();

    if (!firstName || !lastName) {
      return jsonError('First name and last name are required', 400);
    }

    const updated = updateDemoDb((db) => {
      const user = db.users.find((u) => !u.isDeleted && u._id === auth.userId);
      if (!user) return null;
      user.firstName = firstName;
      user.lastName = lastName;
      user.updatedAt = new Date().toISOString();
      const { passwordHash: _ph, ...safe } = user;
      void _ph;
      return safe;
    });

    if (!updated) return jsonError('User not found', 404);

    return jsonOk({
      success: true,
      message: 'Profile updated successfully',
      data: updated,
    });
  } catch {
    return jsonError('Invalid request payload', 400);
  }
}
