'use client';

import { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useAppSelector } from '@/app/redux/hooks/hook';
import { selectCurrentToken } from '@/app/redux/features/auth/authSlice';
import { adminApi, type AdminReviewItem, type AdminUserItem } from '../_lib/adminApi';
import { showToast } from '@/app/utils/Toast';

export default function AdminUsersPage() {
  const token = useAppSelector(selectCurrentToken);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [reviews, setReviews] = useState<AdminReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!token) return;
    try {
      const res = await adminApi.getUsersAndReviews(token);
      setUsers(res.users);
      setReviews(res.reviews);
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Failed to load users and reviews',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUserUpdate = async (
    id: string,
    patch: { status?: string; role?: string }
  ) => {
    if (!token) return;
    try {
      await adminApi.updateUser(token, id, patch);
      showToast({ message: 'User updated', type: 'success' });
      loadData();
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Update failed',
        type: 'error',
      });
    }
  };

  const handleDeleteReview = async (productId: string, reviewId: string) => {
    if (!token || !confirm('Remove this customer review?')) return;
    try {
      await adminApi.deleteReview(token, productId, reviewId);
      showToast({ message: 'Review deleted', type: 'success' });
      loadData();
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Delete failed',
        type: 'error',
      });
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Loading users and reviews...</div>;
  }

  return (
    <div className="space-y-8">
      {/* Users Table */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">
          Registered Users ({users.length})
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">Email</th>
                <th className="px-4 py-2.5">Orders</th>
                <th className="px-4 py-2.5">Verified</th>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {u.firstName} {u.lastName}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{u.email}</td>
                  <td className="px-4 py-3 text-slate-700">{u.orderCount}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        u.isVerified
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {u.isVerified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => handleUserUpdate(u._id, { role: e.target.value })}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs"
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.status}
                      onChange={(e) => handleUserUpdate(u._id, { status: e.target.value })}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Reviews Moderation */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">
          Product Reviews ({reviews.length})
        </h3>
        {reviews.length === 0 ? (
          <p className="text-sm text-slate-500">No product reviews submitted yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {reviews.map((rev) => (
              <div
                key={`${rev.productId}-${rev.id}`}
                className="py-3 flex items-start justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-semibold text-slate-900">{rev.name}</span>
                    <span className="text-amber-500">{'★'.repeat(rev.rating)}</span>
                    <span className="text-xs text-slate-400">on {rev.productName}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{rev.comment}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{rev.date}</p>
                </div>
                <button
                  onClick={() => handleDeleteReview(rev.productId, rev.id)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-red-300 hover:text-red-600"
                  title="Delete review"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
