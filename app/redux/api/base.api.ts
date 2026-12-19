import {
  createApi,
  fetchBaseQuery,
  type DefinitionType,
  type BaseQueryApi,
  type BaseQueryFn,
  type FetchArgs,
} from '@reduxjs/toolkit/query/react';
import { RootState } from '../store';
import { tagTypes } from './tagTypes';
import { logout, setUser, TUser } from '../features/auth/authSlice';

const BASE_API_URL = process.env.NEXT_PUBLIC_BASE_API_URL || '/api';

const baseQuery = fetchBaseQuery({
  baseUrl: BASE_API_URL,
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) {
      headers.set('authorization', `${token}`);
    }
    return headers;
  },
});

const baseQueryWithRefreshToken: BaseQueryFn<FetchArgs, BaseQueryApi, DefinitionType> = async (
  args,
  api,
  extraOptions
): Promise<any> => {
  let result = await baseQuery(args, api, extraOptions);

  if (result?.error?.status === 401) {
    try {
      const res = await fetch(`${BASE_API_URL}/auth/refresh-token`, {
        method: 'POST',
        credentials: 'include',
      });

      const parsed = await res.json().catch(() => null);
      const accessToken = parsed?.data?.result?.accessToken;
      const user = (api.getState() as RootState).auth.user as TUser | null;

      if (accessToken && user) {
        api.dispatch(
          setUser({
            user,
            token: accessToken,
          })
        );

        result = await baseQuery(args, api, extraOptions);
      } else {
        api.dispatch(logout());
      }
    } catch {
      api.dispatch(logout());
    }
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'baseApi',
  baseQuery: baseQueryWithRefreshToken,
  tagTypes: tagTypes,
  endpoints: () => ({}),
});
