import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getAuthUser } from './auth';

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json(
    {
      success: false,
      message,
      data: null,
    },
    { status }
  );
}

/** Revalidate storefront routes after demo store mutations so SSR reflects changes immediately. */
export function revalidateStorefront() {
  try {
    revalidatePath('/', 'layout');
  } catch {
    // Ignore outside Next.js request context
  }
}

/** Verify that the incoming request belongs to an authenticated admin user. */
export function requireAdmin(req: Request) {
  const user = getAuthUser(req);
  if (!user) {
    return { error: jsonError('Authentication required', 401), user: null };
  }
  if (user.role !== 'admin') {
    return { error: jsonError('Admin access required', 403), user: null };
  }
  return { error: null, user };
}
