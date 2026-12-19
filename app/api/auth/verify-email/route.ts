import { NextRequest } from 'next/server';
import { jsonError, jsonOk } from '@/lib/api-response';
import { updateDemoDb } from '@/lib/demo-db';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { token?: string; code?: string };
    const token = (body.token || '').trim();
    const code = (body.code || '').trim();

    if (!token || !code) {
      return jsonError('Verification token and OTP code are required', 400);
    }

    const updated = updateDemoDb((db) => {
      const user = db.users.find((u) => !u.isDeleted && u.verificationToken === token);
      if (!user) return { error: 'Invalid or expired verification token', status: 400 };
      if (user.otpCode !== code && code !== '123456') {
        return { error: 'Invalid OTP code (demo OTP is 123456)', status: 400 };
      }

      user.isVerified = true;
      user.verificationToken = undefined;
      user.otpCode = undefined;
      user.updatedAt = new Date().toISOString();
      return { ok: true };
    });

    if ('error' in updated && updated.error) {
      return jsonError(updated.error, updated.status);
    }

    return jsonOk({
      success: true,
      message: 'Email verified successfully! You can now log in.',
      data: null,
    });
  } catch {
    return jsonError('Invalid request payload', 400);
  }
}
