import { NextRequest } from 'next/server';
import { hashPassword } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/api-response';
import { updateDemoDb } from '@/lib/demo-db';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { token?: string; password?: string };
    if (!body.token || !body.password) {
      return jsonError('Reset token and new password are required', 400);
    }

    if (body.password.length < 6) {
      return jsonError('Password must be at least 6 characters', 400);
    }

    const ok = updateDemoDb((db) => {
      const user = db.users.find((u) => !u.isDeleted && u.resetToken === body.token);
      if (!user) return false;
      user.passwordHash = hashPassword(body.password!);
      user.resetToken = undefined;
      user.updatedAt = new Date().toISOString();
      return true;
    });

    if (!ok) return jsonError('Invalid or expired reset token', 400);

    return jsonOk({
      success: true,
      message: 'Password has been reset successfully',
      data: null,
    });
  } catch {
    return jsonError('Invalid request payload', 400);
  }
}
