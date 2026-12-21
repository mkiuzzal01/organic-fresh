'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { jwtDecode } from 'jwt-decode';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Layers,
  ShoppingBag,
  FileText,
  Users,
  LogOut,
  ExternalLink,
  RotateCcw,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/redux/hooks/hook';
import {
  selectCurrentToken,
  selectCurrentUser,
  setUser,
  type TUser,
} from '@/app/redux/features/auth/authSlice';
import { usePerformLogout } from '@/app/utils/useLogoutAction';
import { useLoginMutation } from '@/app/redux/features/auth/auth.api';
import { showToast } from '@/app/utils/Toast';
import { adminApi } from '../_lib/adminApi';

const navLinks = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree },
  { href: '/admin/sections', label: 'Sections', icon: Layers },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/blogs', label: 'Blogs', icon: FileText },
  { href: '/admin/users', label: 'Users & Reviews', icon: Users },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const token = useAppSelector(selectCurrentToken);
  const performLogout = usePerformLogout();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [email, setEmail] = useState('admin@organicfresh.demo');
  const [password, setPassword] = useState('Admin@1234');
  const [resetting, setResetting] = useState(false);
  const [login, { isLoading }] = useLoginMutation();

  const handleAdminLogin = async (creds: { email: string; password: string }) => {
    try {
      const res = await login(creds).unwrap();
      if (res.success && res?.data?.accessToken) {
        const accessToken = res.data.accessToken as string;
        const refreshToken = res.data.refreshToken as string;
        const decoded = jwtDecode<TUser>(accessToken);

        if (decoded.role !== 'admin') {
          showToast({ message: 'This account does not have admin privileges.', type: 'error' });
          return;
        }

        dispatch(setUser({ user: decoded, token: accessToken }));
        localStorage.setItem('accessToken', accessToken);
        Cookies.set('refreshToken', refreshToken, {
          expires: 60,
          sameSite: 'lax',
          secure: window.location.protocol === 'https:',
        });
        showToast({ message: 'Signed in to Admin Panel', type: 'success' });
        router.refresh();
      }
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message || 'Admin login failed';
      showToast({ message: msg, type: 'error' });
    }
  };

  const handleResetDemo = async () => {
    if (!token) return;
    setResetting(true);
    try {
      await adminApi.resetDemoData(token);
      showToast({ message: 'Demo database reset to default seed data', type: 'success' });
      window.location.reload();
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Failed to reset demo data',
        type: 'error',
      });
    } finally {
      setResetting(false);
    }
  };

  if (!user || !token || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#81b03f]/15 text-[#81b03f]">
              <ShieldCheck size={26} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">OrganicFresh Admin</h1>
            <p className="text-sm text-slate-500">
              Sign in with an administrator account to manage demo catalog, orders, and content.
            </p>
            {user && user.role !== 'admin' && (
              <p className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
                Currently signed in as a customer ({user.role}). Please sign in with the demo admin account below.
              </p>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAdminLogin({ email, password });
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#81b03f] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#81b03f] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-lg bg-[#81b03f] py-2.5 text-sm font-semibold text-white hover:bg-[#6d9434] transition disabled:opacity-60"
            >
              {isLoading ? 'Signing in...' : 'Sign In to Admin'}
            </button>
          </form>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600 space-y-2">
            <div className="font-semibold text-slate-800">Demo Admin Credentials</div>
            <div>
              Email: <code className="font-mono text-slate-900">admin@organicfresh.demo</code>
            </div>
            <div>
              Password: <code className="font-mono text-slate-900">Admin@1234</code>
            </div>
            <button
              type="button"
              disabled={isLoading}
              onClick={() =>
                handleAdminLogin({
                  email: 'admin@organicfresh.demo',
                  password: 'Admin@1234',
                })
              }
              className="mt-1 w-full rounded-lg border border-[#81b03f] bg-white py-1.5 font-semibold text-[#81b03f] hover:bg-[#81b03f] hover:text-white transition"
            >
              One-Click Demo Admin Login
            </button>
          </div>

          <div className="text-center">
            <Link href="/" className="text-sm text-slate-500 hover:text-[#81b03f]">
              ← Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-100 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <Link href="/admin" className="text-xl font-bold tracking-wide text-white">
            🌿 OrganicAdmin
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-[#81b03f] text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-2">
          <button
            onClick={handleResetDemo}
            disabled={resetting}
            className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-amber-300 hover:bg-slate-800 transition"
          >
            <RotateCcw size={15} />
            {resetting ? 'Resetting...' : 'Reset Demo Data'}
          </button>
          <Link
            href="/"
            className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 transition"
          >
            <ExternalLink size={15} />
            View Live Storefront
          </Link>
          <button
            onClick={async () => {
              await performLogout();
              router.push('/');
            }}
            className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-400 hover:bg-slate-800 transition"
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-600"
            >
              <Menu size={18} />
            </button>
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                Demo Store Management
              </p>
              <h2 className="text-base font-semibold text-slate-800">
                {navLinks.find((l) =>
                  l.href === '/admin' ? pathname === '/admin' : pathname.startsWith(l.href)
                )?.label || 'Dashboard'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-medium text-emerald-700">
              Demo Server Connected
            </span>
            <Link
              href="/"
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[#81b03f] hover:text-[#81b03f] transition"
            >
              Storefront ↗
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
