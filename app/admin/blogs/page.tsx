'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useAppSelector } from '@/app/redux/hooks/hook';
import { selectCurrentToken } from '@/app/redux/features/auth/authSlice';
import { adminApi } from '../_lib/adminApi';
import { showToast } from '@/app/utils/Toast';
import ModalContainer from '@/app/components/shared/modals/ModalContainer';
import type { TBlog } from '@/app/redux/types/TBlog';

const BLOG_PRESETS = [
  '/images/blogs/farm-to-table.svg',
  '/images/blogs/organic-soil.svg',
  '/images/blogs/seasonal-eating.svg',
  '/images/blogs/healthy-smoothies.svg',
];

export default function AdminBlogsPage() {
  const token = useAppSelector(selectCurrentToken);
  const [blogs, setBlogs] = useState<TBlog[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Sustainability');
  const [thumbnail, setThumbnail] = useState(BLOG_PRESETS[0]);
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

  const loadBlogs = useCallback(async () => {
    if (!token) return;
    try {
      const data = await adminApi.getBlogs(token);
      setBlogs(data);
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Failed to load blogs',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadBlogs();
  }, [loadBlogs]);

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Sustainability');
    setThumbnail(BLOG_PRESETS[0]);
    setDescription('');
    setContent('');
    setModalOpen(true);
  };

  const openEdit = (blog: TBlog) => {
    setEditingId(blog._id);
    setTitle(blog.title);
    setCategory(blog.category);
    setThumbnail(blog.thumbnail);
    setDescription(blog.description);
    setContent(blog.content);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    try {
      const payload = { title, category, thumbnail, description, content };
      if (editingId) {
        await adminApi.updateBlog(token, editingId, payload);
        showToast({ message: 'Blog updated', type: 'success' });
      } else {
        await adminApi.createBlog(token, payload);
        showToast({ message: 'Blog published', type: 'success' });
      }
      setModalOpen(false);
      loadBlogs();
    } catch (err: unknown) {
      showToast({
        message: err instanceof Error ? err.message : 'Failed to save blog',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, blogTitle: string) => {
    if (!token || !confirm(`Delete blog "${blogTitle}"?`)) return;
    try {
      await adminApi.deleteBlog(token, id);
      showToast({ message: 'Blog deleted', type: 'success' });
      loadBlogs();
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
        <p className="text-sm text-slate-500">Publish and manage articles shown on the storefront blog.</p>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-[#81b03f] px-4 py-2 text-sm font-semibold text-white hover:bg-[#6d9434] transition"
        >
          <Plus size={16} />
          New Article
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading articles...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {blogs.map((blog) => (
            <div
              key={blog._id}
              className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs flex flex-col"
            >
              <div className="relative h-44 w-full bg-slate-100">
                <Image src={blog.thumbnail} alt={blog.title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#81b03f]">
                    {blog.category}
                  </span>
                  <h3 className="mt-1.5 text-base font-bold text-slate-900">{blog.title}</h3>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2">{blog.description}</p>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-[11px] text-slate-400">
                    {new Date(blog.createdAt).toLocaleDateString()}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEdit(blog)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-[#81b03f] hover:text-[#81b03f]"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(blog._id, blog.title)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-red-300 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ModalContainer open={modalOpen} onOpenChange={setModalOpen} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <h3 className="text-xl font-bold text-slate-900">
            {editingId ? 'Edit Article' : 'Publish New Article'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Title *</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Category *</label>
              <input
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Cover Image</label>
            <div className="flex gap-2">
              <input
                value={thumbnail}
                onChange={(e) => setThumbnail(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={BLOG_PRESETS.includes(thumbnail) ? thumbnail : ''}
                onChange={(e) => {
                  if (e.target.value) setThumbnail(e.target.value);
                }}
                className="rounded-lg border border-slate-300 px-2 py-2 text-xs"
              >
                <option value="">Presets...</option>
                {BLOG_PRESETS.map((p) => (
                  <option key={p} value={p}>
                    {p.split('/').pop()}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Summary *</label>
            <textarea
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Content *</label>
            <textarea
              rows={5}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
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
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Article'}
            </button>
          </div>
        </form>
      </ModalContainer>
    </div>
  );
}
