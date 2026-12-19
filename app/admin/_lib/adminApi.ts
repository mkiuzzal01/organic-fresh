import type { TBlog } from '@/app/redux/types/TBlog';
import type { TCategory } from '@/app/redux/types/TCategory';
import type { Order } from '@/app/redux/types/TProfile';
import type { DemoProductRecord, DemoReviewRecord } from '@/lib/demo-seed';

const BASE_API = process.env.NEXT_PUBLIC_BASE_API_URL || '/api';

export interface AdminOverviewData {
  stats: {
    totalRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    totalProducts: number;
    lowStockCount: number;
    totalCategories: number;
    totalUsers: number;
    totalBlogs: number;
    totalReviews: number;
  };
  recentOrders: Order[];
  topProducts: {
    _id: string;
    name: string;
    price: number;
    stock: number;
    total_sale: number;
    thumbnail: string;
    mainCategory: string;
  }[];
  lowStockProducts: {
    _id: string;
    name: string;
    stock: number;
    code: string;
  }[];
}

export interface AdminSectionItem {
  _id: string;
  title: string;
  subTitle: string;
  description: string;
  status: 'active' | 'inactive';
  productIds: string[];
  products: { _id: string; name: string; price: number; thumbnail: string }[];
}

export interface AdminUserItem {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'user' | 'admin' | string;
  status: 'active' | 'inactive' | string;
  isVerified: boolean;
  createdAt: string;
  orderCount: number;
}

export interface AdminReviewItem extends DemoReviewRecord {
  productName: string;
  productSlug: string;
}

export async function adminFetch<T>(
  path: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${BASE_API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      authorization: token,
      ...(options.headers || {}),
    },
    credentials: 'include',
  });

  const json = (await res.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
    data?: T;
  } | null;

  if (!res.ok || !json?.success) {
    throw new Error(json?.message || `Request failed (${res.status})`);
  }

  return json.data as T;
}

export const adminApi = {
  getOverview: (token: string) => adminFetch<AdminOverviewData>('/admin/overview', token),

  getProducts: (token: string) => adminFetch<DemoProductRecord[]>('/admin/products', token),
  createProduct: (token: string, body: Record<string, unknown>) =>
    adminFetch<DemoProductRecord>('/admin/products', token, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateProduct: (token: string, id: string, body: Record<string, unknown>) =>
    adminFetch<DemoProductRecord>(`/admin/products/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  deleteProduct: (token: string, id: string) =>
    adminFetch<null>(`/admin/products/${id}`, token, { method: 'DELETE' }),

  getCategories: (token: string) => adminFetch<TCategory[]>('/admin/categories', token),
  createCategory: (token: string, body: Record<string, unknown>) =>
    adminFetch<TCategory>('/admin/categories', token, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateCategory: (token: string, id: string, body: Record<string, unknown>) =>
    adminFetch<TCategory>(`/admin/categories/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  deleteCategory: (token: string, id: string) =>
    adminFetch<null>(`/admin/categories/${id}`, token, { method: 'DELETE' }),

  getSections: (token: string) => adminFetch<AdminSectionItem[]>('/admin/sections', token),
  updateSection: (token: string, id: string, body: Record<string, unknown>) =>
    adminFetch<AdminSectionItem>(`/admin/sections/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  getOrders: (token: string) => adminFetch<Order[]>('/admin/orders', token),
  updateOrderStatus: (token: string, id: string, status: string) =>
    adminFetch<Order>(`/admin/orders/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteOrder: (token: string, id: string) =>
    adminFetch<null>(`/admin/orders/${id}`, token, { method: 'DELETE' }),

  getBlogs: (token: string) => adminFetch<TBlog[]>('/admin/blogs', token),
  createBlog: (token: string, body: Record<string, unknown>) =>
    adminFetch<TBlog>('/admin/blogs', token, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateBlog: (token: string, id: string, body: Record<string, unknown>) =>
    adminFetch<TBlog>(`/admin/blogs/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  deleteBlog: (token: string, id: string) =>
    adminFetch<null>(`/admin/blogs/${id}`, token, { method: 'DELETE' }),

  getUsersAndReviews: (token: string) =>
    adminFetch<{ users: AdminUserItem[]; reviews: AdminReviewItem[] }>('/admin/users', token),
  updateUser: (token: string, id: string, body: { status?: string; role?: string }) =>
    adminFetch<AdminUserItem>(`/admin/users/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  deleteReview: (token: string, productId: string, reviewId: string) =>
    adminFetch<null>(`/admin/reviews/${productId}/${reviewId}`, token, {
      method: 'DELETE',
    }),

  resetDemoData: (token: string) =>
    adminFetch<null>('/admin/reset', token, { method: 'POST' }),
};
