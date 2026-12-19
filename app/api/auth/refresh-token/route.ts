import { NextRequest } from 'next/server';
import { createAccessToken, verifyJwt } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/api-response';
import { getDemoDb } from '@/lib/demo-db';

export async function POST(req: NextRequest) {
  const cookieToken = req.cookies.get('refreshToken')?.value;
  if (!cookieToken) {
    return jsonError('Refresh token missing', 401);
  }

  const decoded = verifyJwt(cookieToken);
  if (!decoded) {
    return jsonError('Invalid or expired refresh token', 401);
  }

  const db = getDemoDb();
  const user = db.users.find((u) => !u.isDeleted && u._id === decoded.userId);
  if (!user || user.status !== 'active') {
    return jsonError('User account not available', 401);
  }

  const accessToken = createAccessToken(user);

  return jsonOk({
    success: true,
    message: 'Access token refreshed',
    data: {
      result: {
        accessToken,
      },
    },
  });
}
