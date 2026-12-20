'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useAppSelector } from '@/app/redux/hooks/hook';
import { selectCurrentToken } from '@/app/redux/features/auth/authSlice';
import { adminApi } from '../_lib/adminApi';
import { showToast } from '@/app/utils/Toast';
import ModalContainer from '@/app/components/shared/modals/ModalContainer';
import type { TCategory } from '@/app/redux/types/TCategory';

const CATEGORY_PRESETS = [
  '/images/categories/fruits.svg',
  '/images/categories/vegetables.svg',
  '/images/categories/dairy-eggs.svg',
  '/images/categories/honey-pantry.svg',
  '/images/categories/grains-nuts.svg',
  '/images/categories/herbs-spices.svg',
];

export default function AdminCategoriesPage() {
  const token = useAppSelector(selectCurrentToken);
  const [categories, setCategories] = useState<TCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [serial, setSerial] = useState('1');
  const [image, setImage] = useState(CATEGORY_PRESETS[0]);
  const [saving, setSaving] = useState(false);

  const loadCategories = useCallback(async () => {
    if (!token) return;
    try {
      const data = await adminApi.getCategories(token);
      setCategories(data);
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Failed to load categories',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openCreate = () => {
    setEditingId(null);
    setName('');
    setSerial(String(categories.length + 1));
    setImage(CATEGORY_PRESETS[0]);
    setModalOpen(true);
  };

  const openEdit = (cat: TCategory) => {
    setEditingId(cat._id);
    setName(cat.name);
    setSerial(String(cat.serial));
    setImage(cat.image);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    try {
      const payload = { name, serial: Number(serial), image };
      if (editingId) {
        await adminApi.updateCategory(token, editingId, payload);
        showToast({ message: 'Category updated', type: 'success' });
      } else {
        await adminApi.createCategory(token, payload);
        showToast({ message: 'Category created', type: 'success' });
      }
      setModalOpen(false);
      loadCategories();
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Failed to save category',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, catName: string) => {
    if (!token || !confirm(`Delete category "${catName}"?`)) return;
    try {
      await adminApi.deleteCategory(token, id);
      showToast({ message: 'Category deleted', type: 'success' });
      loadCategories();
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Delete failed',
        type: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Categories automatically count matching active products on the storefront.
        </p>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-[#81b03f] px-4 py-2 text-sm font-semibold text-white hover:bg-[#6d9434] transition"
        >
          <Plus size={16} />
          Add Category
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading categories...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs flex items-center gap-4"
            >
              <div className="relative h-16 w-16 shrink-0 rounded-lg border border-slate-100 overflow-hidden bg-slate-50">
                <Image src={cat.image} alt={cat.name} fill sizes="64px" className="object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-900 truncate">{cat.name}</h3>
                <p className="text-xs text-slate-400">
                  Slug: {cat.slug} • Order #{cat.serial}
                </p>
                <p className="text-xs font-medium text-[#81b03f] mt-1">
                  {cat.productCount} product(s)
                </p>
              </div>
              <div className="flex flex-col gap-1.5">
                <button
                  onClick={() => openEdit(cat)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-[#81b03f] hover:text-[#81b03f]"
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => handleDelete(cat._id, cat.name)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-red-300 hover:text-red-600"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ModalContainer open={modalOpen} onOpenChange={setModalOpen} size="md">
        <form onSubmit={handleSave} className="space-y-4">
          <h3 className="text-xl font-bold text-slate-900">
            {editingId ? 'Edit Category' : 'Add Category'}
          </h3>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Display Order</label>
            <input
              type="number"
              min={1}
              value={serial}
              onChange={(e) => setSerial(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Image URL</label>
            <div className="flex gap-2">
              <input
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={CATEGORY_PRESETS.includes(image) ? image : ''}
                onChange={(e) => {
                  if (e.target.value) setImage(e.target.value);
                }}
                className="rounded-lg border border-slate-300 px-2 py-2 text-xs"
              >
                <option value="">Presets...</option>
                {CATEGORY_PRESETS.map((p) => (
                  <option key={p} value={p}>
                    {p.split('/').pop()}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#81b03f] px-4 py-2 text-sm font-semibold text-white"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </ModalContainer>
    </div>
  );
}
