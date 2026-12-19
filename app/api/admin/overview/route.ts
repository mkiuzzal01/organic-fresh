import { NextRequest } from 'next/server';
import { jsonOk, requireAdmin } from '@/lib/api-response';
import { getDemoDb } from '@/lib/demo-db';

export async function GET(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;

  const db = getDemoDb();
  const activeProducts = db.products.filter((p) => !p.isDeleted);
  const activeUsers = db.users.filter((u) => !u.isDeleted);

  const totalRevenue = db.orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const pendingOrders = db.orders.filter((o) => o.status === 'pending').length;
  const completedOrders = db.orders.filter((o) => o.status === 'completed').length;
  const lowStockProducts = activeProducts.filter((p) => p.stock <= 10);

  const recentOrders = [...db.orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);

  const topProducts = [...activeProducts]
    .sort((a, b) => b.total_sale - a.total_sale)
    .slice(0, 5)
    .map((p) => ({
      _id: p._id,
      name: p.name,
      price: p.price,
      stock: p.stock,
      total_sale: p.total_sale,
      thumbnail: p.thumbnail,
      mainCategory: p.mainCategory,
    }));

  return jsonOk({
    success: true,
    message: 'Admin overview retrieved',
    data: {
      stats: {
        totalRevenue,
        totalOrders: db.orders.length,
        pendingOrders,
        completedOrders,
        totalProducts: activeProducts.length,
        lowStockCount: lowStockProducts.length,
        totalCategories: db.categories.length,
        totalUsers: activeUsers.length,
        totalBlogs: db.blogs.length,
        totalReviews: activeProducts.reduce((sum, p) => sum + p.reviews.length, 0),
      },
      recentOrders,
      topProducts,
      lowStockProducts: lowStockProducts.map((p) => ({
        _id: p._id,
        name: p.name,
        stock: p.stock,
        code: p.code,
      })),
    },
  });
}
