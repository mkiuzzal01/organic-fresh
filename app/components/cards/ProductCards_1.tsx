import { ShopProduct } from '@/app/redux/types/TShop';
import { Search, Star } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import AddToWishlist from '../shared/buttons/AddToWishlist';
import AddToCart_1 from '../shared/buttons/AddToCart_1';

interface ProductCardsProps {
  payload: ShopProduct;
}

export default function ProductCards_1({ payload }: ProductCardsProps) {
  const hasDiscount =
    payload?.discount_price > 0 && payload?.discount_price < payload?.price;
  const effectivePrice = hasDiscount ? payload.discount_price : payload.price;

  return (
    <div className="group relative flex flex-col bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:shadow-[#81b03f]/60 transition-all duration-300">
      <div className="relative w-full aspect-square overflow-hidden bg-slate-50">
        <Image
          src={payload?.thumbnail || '/images/products/apple.svg'}
          alt={payload?.name || 'Product Image'}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {hasDiscount && (
          <span className="absolute top-2.5 left-2.5 z-10 rounded-full bg-[#81b03f] px-2.5 py-0.5 text-[10px] font-bold uppercase text-white shadow">
            Sale
          </span>
        )}

        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300" />

        <div className="absolute bottom-0 left-0 right-0 flex justify-center gap-2 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out">
          <Link href={`/shop/${payload?.slug}`}>
            <button
              title="Quick view"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-600 shadow-md hover:bg-[#81b03f] hover:text-white transition-colors duration-150"
            >
              <Search size={15} strokeWidth={2} />
            </button>
          </Link>
          <AddToWishlist product={payload} />
          <AddToCart_1
            id={payload._id}
            code={payload.code}
            name={payload.name}
            price={effectivePrice}
            quantity={1}
            thumbnail={payload.thumbnail}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2 p-3.5">
        <Link href={`/shop/${payload?.slug}`}>
          <h3 className="text-lg font-semibold text-slate-800 leading-snug line-clamp-2 group-hover:text-[#81b03f] transition-colors duration-200">
            {payload?.name}
          </h3>
        </Link>

        {payload?.rating != null && (
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={11}
                className={
                  i < Math.round(payload.rating)
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-200 fill-slate-200'
                }
              />
            ))}
            <span className="text-[10px] text-slate-400 ml-0.5">({payload.rating})</span>
          </div>
        )}

        <div className="h-px w-full bg-slate-100" />

        <div className="flex items-center gap-2">
          <span className="text-base font-bold text-slate-800">৳ {effectivePrice}</span>
          {hasDiscount && (
            <span className="text-xs text-slate-400 line-through">৳ {payload.price}</span>
          )}
        </div>
      </div>
    </div>
  );
}
