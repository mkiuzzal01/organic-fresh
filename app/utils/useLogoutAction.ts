'use client';

import { useCallback } from 'react';
import Cookies from 'js-cookie';
import { useAppDispatch } from '@/app/redux/hooks/hook';
import { logout } from '@/app/redux/features/auth/authSlice';
import { useLogoutMutation } from '@/app/redux/features/auth/auth.api';
import { baseApi } from '@/app/redux/api/base.api';

/** Clear client auth state, refresh cookies, and RTK Query cache cleanly on logout. */
export function usePerformLogout() {
  const dispatch = useAppDispatch();
  const [logoutRequest] = useLogoutMutation();

  return useCallback(async () => {
    try {
      await logoutRequest({}).unwrap();
    } catch {
      // Ignore network/session errors when clearing local session
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken');
      }
      Cookies.remove('refreshToken');
      dispatch(logout());
      dispatch(baseApi.util.resetApiState());
    }
  }, [dispatch, logoutRequest]);
}
