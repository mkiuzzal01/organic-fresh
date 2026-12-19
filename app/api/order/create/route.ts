import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { jsonError, jsonOk, revalidateStorefront } from '@/lib/api-response';
import { updateDemoDb } from '@/lib/demo-db';
import type { Order, OrderItem, ShippingAddress } from '@/app/redux/types/TProfile';

interface CreateOrderBody {
  name?: string;
  phone?: string;
  paymentMethod?: string;
  orderItems?: Omit<OrderItem, '_id' | 'variants'>[];
  shippingAddress?: ShippingAddress;
  shippingCharge?: number;
  subTotal?: number;
  total?: number;
}

export async function POST(req: NextRequest) {
  const auth = getAuthUser(req);
  if (!auth) {
    return jsonError('Please login to place an order', 401);
  }

  try {
    const body = (await req.json()) as CreateOrderBody;

    if (!body.orderItems || body.orderItems.length === 0) {
      return jsonError('Your cart is empty', 400);
    }

    if (!body.name || !body.phone || !body.shippingAddress?.line1) {
      return jsonError('Shipping name, phone, and address are required', 400);
    }

    const now = new Date().toISOString();
    const order = updateDemoDb((db) => {
      const shippingCharge = Number(body.shippingCharge ?? 50);
      const items: OrderItem[] = body.orderItems!.map((item, idx) => {
        const prod = db.products.find((p) => p._id === item.productId || p.code === item.code);
        if (prod) {
          prod.stock = Math.max(0, prod.stock - Number(item.quantity || 1));
          prod.total_sale += Number(item.quantity || 1);
          prod.updatedAt = now;
        }
        return {
          _id: `oi-${Date.now()}-${idx}`,
          productId: item.productId,
          name: item.name,
          code: item.code,
          quantity: Number(item.quantity || 1),
          price: Number(item.price || prod?.price || 0),
          thumbnail: item.thumbnail || prod?.thumbnail || '/images/products/apple.svg',
          variants: [],
        };
      });

      const subTotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const total = subTotal + shippingCharge;

      const created: Order = {
        _id: `ord-${Date.now().toString().slice(-6)}`,
        name: body.name!.trim(),
        phone: body.phone!.trim(),
        userId: auth.userId,
        isGuestCheckout: false,
        hasCoupon: false,
        shippingCharge,
        paymentMethod: body.paymentMethod || 'Cash On Delivery',
        orderItems: items,
        shippingAddress: body.shippingAddress!,
        subTotal,
        total,
        status: 'pending',
        createdAt: now,
        updatedAt: now,
        __v: 0,
      };

      db.orders.unshift(created);
      const user = db.users.find((u) => u._id === auth.userId);
      if (user) {
        user.hasShippingAddress = true;
        user.updatedAt = now;
      }

      return created;
    });

    revalidateStorefront();

    return jsonOk(
      {
        success: true,
        message: 'Order placed successfully!',
        data: order,
      },
      201
    );
  } catch {
    return jsonError('Failed to create order', 400);
  }
}
