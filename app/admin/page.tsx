'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  DollarSign,
  ShoppingBag,
  Package,
  FolderTree,
  Users,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import { useAppSelector } from '@/app/redux/hooks/hook';
import { selectCurrentToken } from '@/app/redux/features/auth/authSlice';
import { adminApi, type AdminOverviewData } from './_lib/adminApi';
import { showToast } from '@/app/utils/Toast';

export default function AdminOverviewPage() {
  const token = useAppSelector(selectCurrentToken);
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadOverview = useCallback(async () => {
    if (!token) return;
    try {
      const res = await adminApi.getOverview(token);
      setData(res);
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Failed to load dashboard',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleStatusChange = async (orderId: string, status: string) => {
    if (!token) return;
    try {
      await adminApi.updateOrderStatus(token, orderId, status);
      showToast({ message: `Order updated to ${status}`, type: 'success' });
      loadOverview();
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Failed to update status',
        type: 'error',
      });
    }
  };

  if (loading) {
    return <div className="py-16 text-center text-slate-500">Loading dashboard metrics...</div>;
  }

  if (!data) {
    return <div className="py-16 text-center text-slate-500">No overview data available.</div>;
  }

  const { stats, recentOrders, topProducts, lowStockProducts } = data;

  const cards = [
    {
      label: 'Total Revenue',
      value: `৳ ${stats.totalRevenue.toLocaleString()}`,
      sub: `${stats.completedOrders} completed orders`,
      icon: DollarSign,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      sub: `${stats.pendingOrders} pending review`,
      icon: ShoppingBag,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Catalog Products',
      value: stats.totalProducts,
      sub: `${stats.lowStockCount} low stock alerts`,
      icon: Package,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Categories',
      value: stats.totalCategories,
      sub: 'Active storefront groups',
      icon: FolderTree,
      color: 'bg-purple-50 text-purple-600',
    },
    {
      label: 'Users',
      value: stats.totalUsers,
      sub: `${stats.totalReviews} product reviews`,
      icon: Users,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Blog Posts',
      value: stats.totalBlogs,
      sub: 'Published journal entries',
      icon: FileText,
      color: 'bg-rose-50 text-rose-600',
    },
  ];

  return (
    <div className="space-y-8">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex items-start justify-between"
            >
              <div>
                <p className="text-sm font-medium text-slate-500">{card.label}</p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900">{card.value}</p>
                <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
              </div>
              <div className={`rounded-xl p-3 ${card.color}`}>
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800">Recent Orders</h3>
            <Link href="/admin/orders" className="text-xs font-semibold text-[#81b03f] hover:underline">
              Manage All →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 text-left text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2.5 pr-3">Order</th>
                  <th className="py-2.5 pr-3">Customer</th>
                  <th className="py-2.5 pr-3">Total</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td className="py-3 pr-3 font-mono text-xs text-slate-600">{order._id}</td>
                    <td className="py-3 pr-3">
                      <div className="font-medium text-slate-800">{order.name}</div>
                      <div className="text-xs text-slate-400">{order.orderItems.length} item(s)</div>
                    </td>
                    <td className="py-3 pr-3 font-semibold text-slate-800">৳ {order.total}</td>
                    <td className="py-3">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium bg-white"
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Products & Alerts */}
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Top Selling</h3>
              <Link href="/admin/products" className="text-xs font-semibold text-[#81b03f] hover:underline">
                Products →
              </Link>
            </div>
            <div className="space-y-3">
              {topProducts.map((p) => (
                <div key={p._id} className="flex items-center gap-3">
                  <div className="relative h-10 w-10 shrink-0 rounded-lg border border-slate-100 bg-slate-50 overflow-hidden">
                    <Image src={p.thumbnail} alt={p.name} fill sizes="40px" className="object-contain p-1" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">{p.name}</p>
                    <p className="text-xs text-slate-400">
                      {p.total_sale} sold • Stock: {p.stock}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-slate-700">৳ {p.price}</span>
                </div>
              ))}
            </div>
          </div>

          {lowStockProducts.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-2">
              <div className="flex items-center gap-2 text-amber-800 font-semibold text-sm">
                <AlertTriangle size={16} />
                Low Stock Alert ({lowStockProducts.length})
              </div>
              <ul className="text-xs text-amber-700 space-y-1">
                {lowStockProducts.map((item) => (
                  <li key={item._id}>
                    {item.name} — <strong>{item.stock}</strong> remaining
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
