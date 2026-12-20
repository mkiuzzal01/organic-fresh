'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Trash2 } from 'lucide-react';
import { useAppSelector } from '@/app/redux/hooks/hook';
import { selectCurrentToken } from '@/app/redux/features/auth/authSlice';
import { adminApi } from '../_lib/adminApi';
import { showToast } from '@/app/utils/Toast';
import type { Order } from '@/app/redux/types/TProfile';

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  processing: 'bg-blue-100 text-blue-800',
  completed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function AdminOrdersPage() {
  const token = useAppSelector(selectCurrentToken);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  const loadOrders = useCallback(async () => {
    if (!token) return;
    try {
      const data = await adminApi.getOrders(token);
      setOrders(data);
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Failed to load orders',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const handleStatusChange = async (id: string, status: string) => {
    if (!token) return;
    try {
      await adminApi.updateOrderStatus(token, id, status);
      showToast({ message: `Order updated to ${status}`, type: 'success' });
      loadOrders();
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Update failed',
        type: 'error',
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!token || !confirm(`Delete order ${id}?`)) return;
    try {
      await adminApi.deleteOrder(token, id);
      showToast({ message: 'Order deleted', type: 'success' });
      loadOrders();
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Delete failed',
        type: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['all', 'pending', 'processing', 'completed', 'cancelled'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === status
                  ? 'bg-[#81b03f] text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500">{filtered.length} order(s)</span>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading orders...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white py-12 text-center text-slate-500">
          No orders matching this filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <div
              key={order._id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-slate-800">
                      #{order._id}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        STATUS_BADGE[order.status] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {order.name} • {order.phone} •{' '}
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-400">
                    {order.shippingAddress?.line1}, {order.shippingAddress?.district},{' '}
                    {order.shippingAddress?.division}, {order.shippingAddress?.country}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium"
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <button
                    onClick={() => handleDelete(order._id)}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-red-300 hover:text-red-600"
                    title="Delete order"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {order.orderItems.map((item) => (
                  <div
                    key={item._id || item.code}
                    className="flex items-center gap-3 rounded-lg bg-slate-50 p-2.5"
                  >
                    <div className="relative h-10 w-10 shrink-0 rounded border border-slate-200 bg-white overflow-hidden">
                      <Image src={item.thumbnail} alt={item.name} fill sizes="40px" className="object-contain p-1" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800">{item.name}</p>
                      <p className="text-[11px] text-slate-500">
                        Qty: {item.quantity} × ৳ {item.price}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-slate-700">
                      ৳ {item.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-between items-center text-xs text-slate-500 pt-1">
                <span>Payment: {order.paymentMethod}</span>
                <span className="text-sm font-bold text-slate-900">
                  Total: ৳ {order.total} (incl. ৳ {order.shippingCharge} shipping)
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
