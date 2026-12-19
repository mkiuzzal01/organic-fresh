'use client';

import { useCallback, useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useAppSelector } from '@/app/redux/hooks/hook';
import { selectCurrentToken } from '@/app/redux/features/auth/authSlice';
import { adminApi, type AdminSectionItem } from '../_lib/adminApi';
import { showToast } from '@/app/utils/Toast';
import type { DemoProductRecord } from '@/lib/demo-seed';

export default function AdminSectionsPage() {
  const token = useAppSelector(selectCurrentToken);
  const [sections, setSections] = useState<AdminSectionItem[]>([]);
  const [products, setProducts] = useState<DemoProductRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!token) return;
    try {
      const [secs, prods] = await Promise.all([
        adminApi.getSections(token),
        adminApi.getProducts(token),
      ]);
      setSections(secs);
      setProducts(prods);
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Failed to load sections',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateLocal = (id: string, patch: Partial<AdminSectionItem>) => {
    setSections((prev) => prev.map((s) => (s._id === id ? { ...s, ...patch } : s)));
  };

  const toggleProduct = (sectionId: string, productId: string) => {
    setSections((prev) =>
      prev.map((s) => {
        if (s._id !== sectionId) return s;
        const exists = s.productIds.includes(productId);
        return {
          ...s,
          productIds: exists
            ? s.productIds.filter((id) => id !== productId)
            : [...s.productIds, productId],
        };
      })
    );
  };

  const handleSave = async (sec: AdminSectionItem) => {
    if (!token) return;
    setSavingId(sec._id);
    try {
      await adminApi.updateSection(token, sec._id, {
        title: sec.title,
        subTitle: sec.subTitle,
        description: sec.description,
        status: sec.status,
        productIds: sec.productIds,
      });
      showToast({ message: `Section "${sec.title} ${sec.subTitle}" saved`, type: 'success' });
      loadData();
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Failed to save section',
        type: 'error',
      });
    } finally {
      setSavingId(null);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Loading storefront sections...</div>;
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-500">
        Section 1 drives the Shop sidebar Best Sellers list; Sections 2–4 drive the Home Highlighted Products grid.
      </p>

      <div className="space-y-6">
        {sections.map((sec, idx) => (
          <div
            key={sec._id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#81b03f]">
                  Section #{idx + 1} ({sec._id})
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  {sec.title} {sec.subTitle}
                </h3>
              </div>
              <button
                onClick={() => handleSave(sec)}
                disabled={savingId === sec._id}
                className="inline-flex items-center gap-2 rounded-lg bg-[#81b03f] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6d9434]"
              >
                <Save size={14} />
                {savingId === sec._id ? 'Saving...' : 'Save Section'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Title</label>
                <input
                  value={sec.title}
                  onChange={(e) => updateLocal(sec._id, { title: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Subtitle</label>
                <input
                  value={sec.subTitle}
                  onChange={(e) => updateLocal(sec._id, { subTitle: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Tagline</label>
                <input
                  value={sec.description}
                  onChange={(e) => updateLocal(sec._id, { description: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Status</label>
                <select
                  value={sec.status}
                  onChange={(e) =>
                    updateLocal(sec._id, {
                      status: e.target.value as 'active' | 'inactive',
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-600 mb-2">
                Assigned Products ({sec.productIds.length})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {products.map((p) => {
                  const checked = sec.productIds.includes(p._id);
                  return (
                    <label
                      key={p._id}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs cursor-pointer transition ${
                        checked
                          ? 'border-[#81b03f] bg-emerald-50/60 text-slate-900 font-medium'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleProduct(sec._id, p._id)}
                      />
                      <span className="truncate">{p.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
