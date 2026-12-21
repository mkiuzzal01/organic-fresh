import { NextRequest, NextResponse } from 'next/server';
import { createAccessToken, createRefreshToken, verifyPassword } from '@/lib/auth';
import { jsonError } from '@/lib/api-response';
import { getDemoDb } from '@/lib/demo-db';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';

    if (!email || !password) {
      return jsonError('Email and password are required', 400);
    }

    const db = getDemoDb();
    const user = db.users.find((u) => !u.isDeleted && u.email.toLowerCase() === email);

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return jsonError('Invalid email or password', 401);
    }

    if (user.status !== 'active') {
      return jsonError('Your account is currently inactive', 403);
    }

    const accessToken = createAccessToken(user);
    const refreshToken = createRefreshToken(user);

    const res = NextResponse.json({
      success: true,
      message: 'Login successful',
      data: {
        accessToken,
        refreshToken,
      },
    });

    const isHttps =
      req.nextUrl.protocol === 'https:' ||
      req.headers.get('x-forwarded-proto') === 'https';

    res.cookies.set('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttps,
      path: '/',
      maxAge: 60 * 60 * 24 * 60,
    });

    return res;
  } catch {
    return jsonError('Invalid request payload', 400);
  }
}
