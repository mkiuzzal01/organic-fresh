import crypto from 'crypto';
import { NextRequest } from 'next/server';
import { hashPassword } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/api-response';
import { updateDemoDb } from '@/lib/demo-db';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      firstName?: string;
      lastName?: string;
      email?: string;
      password?: string;
    };

    const firstName = (body.firstName || '').trim();
    const lastName = (body.lastName || '').trim();
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';

    if (!firstName || !lastName || !email || !password) {
      return jsonError('All fields are required', 400);
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonError('Please provide a valid email address', 400);
    }

    if (password.length < 6) {
      return jsonError('Password must be at least 6 characters', 400);
    }

    const result = updateDemoDb((db) => {
      const exists = db.users.some((u) => !u.isDeleted && u.email.toLowerCase() === email);
      if (exists) {
        return { error: 'An account with this email already exists' };
      }

      const now = new Date().toISOString();
      const verificationToken = crypto.randomUUID();
      const otpCode = '123456';

      db.users.push({
        _id: `user-${Date.now()}`,
        firstName,
        lastName,
        email,
        role: 'user',
        status: 'active',
        isVerified: false,
        hasShippingAddress: false,
        wishlist: [],
        paymentHistory: [],
        isDeleted: false,
        deletedAt: null,
        createdAt: now,
        updatedAt: now,
        passwordHash: hashPassword(password),
        verificationToken,
        otpCode,
      });

      return { token: verificationToken, otpCode };
    });

    if ('error' in result && result.error) {
      return jsonError(result.error, 409);
    }

    return jsonOk(
      {
        success: true,
        message: 'Registration successful! Use demo OTP 123456 to verify your email.',
        data: {
          token: result.token,
          demoOtp: result.otpCode,
        },
      },
      201
    );
  } catch {
    return jsonError('Invalid request payload', 400);
  }
}
