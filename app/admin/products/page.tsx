'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { useAppSelector } from '@/app/redux/hooks/hook';
import { selectCurrentToken } from '@/app/redux/features/auth/authSlice';
import { adminApi } from '../_lib/adminApi';
import { showToast } from '@/app/utils/Toast';
import ModalContainer from '@/app/components/shared/modals/ModalContainer';
import type { DemoProductRecord } from '@/lib/demo-seed';
import type { TCategory } from '@/app/redux/types/TCategory';

const PRODUCT_IMAGE_PRESETS = [
  '/images/products/apple.svg',
  '/images/products/avocado.svg',
  '/images/products/banana.svg',
  '/images/products/strawberry.svg',
  '/images/products/spinach.svg',
  '/images/products/tomato.svg',
  '/images/products/carrot.svg',
  '/images/products/broccoli.svg',
  '/images/products/honey.svg',
  '/images/products/milk.svg',
  '/images/products/almonds.svg',
  '/images/products/turmeric.svg',
];

interface ProductFormState {
  name: string;
  code: string;
  mainCategorySlug: string;
  price: string;
  discount_price: string;
  stock: string;
  thumbnail: string;
  short_description: string;
  description: string;
  is_featured: boolean;
  is_active: boolean;
}

const emptyForm: ProductFormState = {
  name: '',
  code: '',
  mainCategorySlug: 'fresh-fruits',
  price: '200',
  discount_price: '0',
  stock: '30',
  thumbnail: '/images/products/apple.svg',
  short_description: '',
  description: '',
  is_featured: true,
  is_active: true,
};

export default function AdminProductsPage() {
  const token = useAppSelector(selectCurrentToken);
  const [products, setProducts] = useState<DemoProductRecord[]>([]);
  const [categories, setCategories] = useState<TCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    if (!token) return;
    try {
      const [prods, cats] = await Promise.all([
        adminApi.getProducts(token),
        adminApi.getCategories(token),
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Failed to load products',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.code.toLowerCase().includes(search.toLowerCase());
      const matchCat = !categoryFilter || p.mainCategorySlug === categoryFilter;
      return matchSearch && matchCat;
    });
  }, [products, search, categoryFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      mainCategorySlug: categories[0]?.slug || 'fresh-fruits',
    });
    setModalOpen(true);
  };

  const openEdit = (p: DemoProductRecord) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      code: p.code,
      mainCategorySlug: p.mainCategorySlug,
      price: String(p.price),
      discount_price: String(p.discount_price || 0),
      stock: String(p.stock),
      thumbnail: p.thumbnail,
      short_description: p.short_description,
      description: p.description,
      is_featured: p.is_featured,
      is_active: p.is_active,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        discount_price: Number(form.discount_price || 0),
        stock: Number(form.stock || 0),
      };
      if (editingId) {
        await adminApi.updateProduct(token, editingId, payload);
        showToast({ message: 'Product updated successfully', type: 'success' });
      } else {
        await adminApi.createProduct(token, payload);
        showToast({ message: 'Product created successfully', type: 'success' });
      }
      setModalOpen(false);
      loadData();
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Failed to save product',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!token || !confirm(`Delete "${name}"?`)) return;
    try {
      await adminApi.deleteProduct(token, id);
      showToast({ message: 'Product deleted', type: 'success' });
      loadData();
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Delete failed',
        type: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex flex-1 gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search products or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-[#81b03f] focus:outline-none"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-[#81b03f] px-4 py-2 text-sm font-semibold text-white hover:bg-[#6d9434] transition"
        >
          <Plus size={16} />
          Add Product
        </button>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading products...</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-11 shrink-0 rounded-lg border border-slate-200 bg-slate-50 overflow-hidden">
                        <Image src={p.thumbnail} alt={p.name} fill sizes="44px" className="object-contain p-1" />
                      </div>
                      <div>
                        <div className="font-medium text-slate-900">{p.name}</div>
                        <div className="text-xs text-slate-400">{p.code}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{p.mainCategory}</td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-slate-800">৳ {p.price}</span>
                    {p.discount_price > 0 && (
                      <span className="ml-2 text-xs text-emerald-600">Sale ৳ {p.discount_price}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`font-medium ${
                        p.stock <= 10 ? 'text-amber-600' : 'text-slate-700'
                      }`}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        p.is_active
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {p.is_active ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        onClick={() => openEdit(p)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-[#81b03f] hover:text-[#81b03f]"
                        title="Edit product"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(p._id, p.name)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-red-300 hover:text-red-600"
                        title="Delete product"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create / Edit Modal */}
      <ModalContainer open={modalOpen} onOpenChange={setModalOpen} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <h3 className="text-xl font-bold text-slate-900">
            {editingId ? 'Edit Product' : 'Add New Product'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Product Code</label>
              <input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="Auto-generated if empty"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Category *</label>
              <select
                value={form.mainCategorySlug}
                onChange={(e) => setForm({ ...form, mainCategorySlug: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Stock *</label>
              <input
                type="number"
                min={0}
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Price (৳) *</label>
              <input
                type="number"
                min={1}
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Discount Price (৳)
              </label>
              <input
                type="number"
                min={0}
                value={form.discount_price}
                onChange={(e) => setForm({ ...form, discount_price: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Thumbnail Image URL or Demo Preset
            </label>
            <div className="flex gap-2">
              <input
                value={form.thumbnail}
                onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={PRODUCT_IMAGE_PRESETS.includes(form.thumbnail) ? form.thumbnail : ''}
                onChange={(e) => {
                  if (e.target.value) setForm({ ...form, thumbnail: e.target.value });
                }}
                className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
              >
                <option value="">Demo Presets...</option>
                {PRODUCT_IMAGE_PRESETS.map((img) => (
                  <option key={img} value={img}>
                    {img.split('/').pop()}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Short Description
            </label>
            <textarea
              rows={2}
              value={form.short_description}
              onChange={(e) => setForm({ ...form, short_description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Full Description (Text or basic HTML)
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex items-center gap-6 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
              />
              Featured Product
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              />
              Active on Storefront
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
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
              className="rounded-lg bg-[#81b03f] px-5 py-2 text-sm font-semibold text-white hover:bg-[#6d9434]"
            >
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </ModalContainer>
    </div>
  );
}
