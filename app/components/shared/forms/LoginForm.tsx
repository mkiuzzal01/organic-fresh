'use client';
import Link from 'next/link';
import AppForm from './AppFrom';
import TextInput from '../inputs/TextInput';
import SubmitButton from '../buttons/SubmitButton';
import SectionHeader from '../SectionHeader';
import { useLoginMutation } from '@/app/redux/features/auth/auth.api';
import { showToast } from '@/app/utils/Toast';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';
import { useAppDispatch } from '@/app/redux/hooks/hook';
import { setUser } from '@/app/redux/features/auth/authSlice';
import Cookies from 'js-cookie';

export default function LoginForm({ redirect }: { redirect?: string }) {
  const dispatch = useAppDispatch();
  const navigate = useRouter();
  const [login, { isLoading }] = useLoginMutation();

  const submitCredentials = async (values: { email: string; password: string }) => {
    try {
      const res = await login(values).unwrap();

      if (res.success && res?.data?.accessToken) {
        const token = res.data.accessToken;
        const refreshToken = res.data.refreshToken;
        const decoded: any = jwtDecode(token);
        dispatch(
          setUser({
            user: decoded,
            token,
          })
        );
        localStorage.setItem("accessToken", token);
        Cookies.set("refreshToken", refreshToken, {
          expires: 60,
          sameSite: "lax",
          secure: window.location.protocol === "https:",
        });
        showToast({
          message: res.message,
          type: "success",
          position: "bottom",
          alignment: "right",
        });

        const safeRedirect =
          redirect && redirect.startsWith('/') && !redirect.startsWith('//')
            ? redirect
            : null;
        const destination =
          safeRedirect || (decoded?.role === "admin" ? "/admin" : "/");
        navigate.push(destination);
      }
    } catch (error: any) {
      showToast({
        message: error?.data?.message || "Login failed",
        type: "error",
        position: "bottom",
        alignment: "right",
      });
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-lg border border-gray-200 p-6 shadow-lg rounded-lg bg-white">
        <SectionHeader title="Login" subtitle="Welcome back! Please enter your details." />

        <AppForm
          defaultValues={{ email: "cymyfesoxo@mailinator.com", password: "Pa$$w0rd!" }}
          onSubmit={submitCredentials}
        >
          <div className="space-y-5">
            <TextInput
              name="email"
              type="email"
              label="Email Address"
              placeholder="Enter your email"
              autoComplete="email"
              required
            />

            <TextInput
              name="password"
              type="password"
              label="Password"
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input type="checkbox" className="accent-black rounded" />
                Remember me
              </label>

              <Link href="/forgot" className="font-medium hover:underline">
                Forgot password?
              </Link>
            </div>

            <SubmitButton disabled={isLoading} isLoading={isLoading} title="Login" className="w-full" />
          </div>
        </AppForm>

        <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900 space-y-2">
          <p className="font-semibold">Quick Demo Accounts:</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isLoading}
              onClick={() =>
                submitCredentials({
                  email: "cymyfesoxo@mailinator.com",
                  password: "Pa$$w0rd!",
                })
              }
              className="rounded border border-[#81b03f] bg-white px-2.5 py-1 font-medium text-[#81b03f] hover:bg-[#81b03f] hover:text-white transition"
            >
              Sign in as Demo Customer
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() =>
                submitCredentials({
                  email: "admin@organicfresh.demo",
                  password: "Admin@1234",
                })
              }
              className="rounded border border-gray-700 bg-gray-800 px-2.5 py-1 font-medium text-white hover:bg-gray-900 transition"
            >
              Sign in as Demo Admin
            </button>
          </div>
        </div>

        <p className="text-center text-sm mt-6 text-gray-600">
          Do not have an account?{' '}
          <Link href="/register" className="font-semibold text-black hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
