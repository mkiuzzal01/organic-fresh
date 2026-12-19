import crypto from 'crypto';
import { NextRequest } from 'next/server';
import { jsonError, jsonOk } from '@/lib/api-response';
import { updateDemoDb } from '@/lib/demo-db';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string };
    const email = (body.email || '').trim().toLowerCase();
    if (!email) return jsonError('Email is required', 400);

    const token = updateDemoDb((db) => {
      const user = db.users.find((u) => !u.isDeleted && u.email.toLowerCase() === email);
      if (!user) return null;
      user.resetToken = crypto.randomUUID();
      user.updatedAt = new Date().toISOString();
      return user.resetToken;
    });

    if (!token) {
      return jsonError('No account found with that email address', 404);
    }

    return jsonOk({
      success: true,
      message: 'Password reset link generated (demo mode)',
      data: { resetToken: token },
    });
  } catch {
    return jsonError('Invalid request payload', 400);
  }
}
