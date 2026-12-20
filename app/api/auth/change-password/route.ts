import { NextRequest } from 'next/server';
import { getAuthUser, hashPassword, verifyPassword } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/api-response';
import { updateDemoDb } from '@/lib/demo-db';

export async function POST(req: NextRequest) {
  const auth = getAuthUser(req);
  if (!auth) return jsonError('Unauthorized', 401);

  try {
    const body = (await req.json()) as {
      oldPassword?: string;
      newPassword?: string;
    };
    if (!body.oldPassword || !body.newPassword) {
      return jsonError('Current and new passwords are required', 400);
    }

    if (body.newPassword.length < 6) {
      return jsonError('New password must be at least 6 characters', 400);
    }

    const res = updateDemoDb((db) => {
      const user = db.users.find((u) => !u.isDeleted && u._id === auth.userId);
      if (!user) return { error: 'User not found', status: 404 };
      if (!verifyPassword(body.oldPassword!, user.passwordHash)) {
        return { error: 'Current password is incorrect', status: 400 };
      }
      user.passwordHash = hashPassword(body.newPassword!);
      user.updatedAt = new Date().toISOString();
      return { ok: true };
    });

    if ('error' in res && res.error) {
      return jsonError(res.error, res.status);
    }

    return jsonOk({
      success: true,
      message: 'Password updated successfully',
      data: null,
    });
  } catch {
    return jsonError('Invalid request payload', 400);
  }
}
