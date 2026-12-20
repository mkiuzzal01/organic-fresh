"use client";
import Image from "next/image";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/app/redux/hooks/hook";
import { removeFromCart, updateCartQuantity } from "@/app/redux/features/cart/cartSlice";
import { setCartModal } from "@/app/redux/features/modal/modalSlice";

export default function Cart() {
  const dispatch = useAppDispatch();
  const { isCartOpen } = useAppSelector((state) => state.modal);
  const { items, subTotal, totalPrice, shippingCharge } = useAppSelector((state) => state.cart);

  if (items.length === 0) {
    return (
      <div className="py-12 text-center space-y-4">
        <p className="text-gray-500">Your cart is currently empty.</p>
        <Link
          href="/shop"
          onClick={() => dispatch(setCartModal(false))}
          className="inline-block bg-[#81b03f] text-white px-6 py-2.5 text-sm font-medium hover:bg-[#6d9434] transition"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between">
      <div className="space-y-6">
        {items.map((item) => (
          <div key={item.id} className="flex gap-4 items-center">
            <div className="relative w-20 h-20 shrink-0 border bg-white">
              <Image
                src={item.thumbnail}
                alt={item.name}
                fill
                sizes="80px"
                className="object-contain p-2"
              />
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-gray-800 truncate">{item.name}</h3>
              <p className="text-gray-500 text-sm">{item.price} ৳</p>
              <div className="mt-1.5 inline-flex items-center gap-2 border border-gray-200 rounded px-1.5 py-0.5">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() =>
                    dispatch(updateCartQuantity({ id: item.id, quantity: item.quantity - 1 }))
                  }
                  className="px-1.5 text-sm font-bold text-gray-600 hover:text-[#81b03f]"
                >
                  −
                </button>
                <span className="text-xs font-semibold text-gray-800 min-w-4 text-center">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() =>
                    dispatch(updateCartQuantity({ id: item.id, quantity: item.quantity + 1 }))
                  }
                  className="px-1.5 text-sm font-bold text-gray-600 hover:text-[#81b03f]"
                >
                  +
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => dispatch(removeFromCart(item.id))}
              className="text-gray-400 hover:text-red-500 text-lg"
              aria-label={`Remove ${item.name}`}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div>
        <div className="border-t my-6"></div>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span>
            <span>{subTotal} ৳</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Shipping Charge</span>
            <span>{shippingCharge} ৳</span>
          </div>
          <div className="flex justify-between font-semibold text-gray-800">
            <span>Total</span>
            <span className="text-[#81b03f]">{totalPrice} ৳</span>
          </div>
        </div>

        <Link href="/checkout">
          <button
            onClick={() => dispatch(setCartModal(!isCartOpen))}
            className="w-full mt-6 bg-[#81b03f] text-white py-3 font-medium hover:bg-[#6d9434] transition"
          >
            CHECKOUT
          </button>
        </Link>
      </div>
    </div>
  );
}
