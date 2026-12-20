'use client';
import ProductCards_1 from '@/app/components/cards/ProductCards_1';
import ProductCards_2 from '@/app/components/cards/ProductCards_2';
import CategoryItems from '@/app/components/category/CategoryItems';
import BestSellers from '@/app/components/products/BestSellers';
import Container from '@/app/components/shared/Container';
import Pagination from '@/app/components/shared/Pagination';
import QueryAction from '@/app/components/shared/QueryAction';
import { ShopProductsData } from '@/app/redux/types/TShop';
import React from 'react';
import Link from 'next/link';
import ViewMode from './ViewMode';
import { TCategory } from '@/app/redux/types/TCategory';
import { ISection } from '@/app/redux/types/THighlighted';

interface ShopProps {
  products: ShopProductsData;
  categoryData?: TCategory[];
  productData?: ISection;
}

export default function Shop({ products, categoryData, productData }: ShopProps) {
  const product = products?.data || [];
  const meta = products?.meta;
  const [view, setView] = React.useState<'grid' | 'list'>('grid');

  return (
    <Container className="px-2 2xl:px-0 py-8">
      <QueryAction isRange={false} />
      <div className="flex flex-col md:flex-row gap-4 py-4 items-start md:justify-between">
        <aside className="md:w-3/12 w-full lg:col-span-3 md:sticky md:top-24">
          <div className="flex items-center justify-between gap-2">
            <QueryAction isFilter={false} isSearch={false} />
            <ViewMode view={view} setView={setView} />
          </div>
          {categoryData && <CategoryItems title="Category" payload={categoryData} />}
          {productData && <BestSellers title="Best Sales" products={productData?.products || []} />}
        </aside>

        <div className="md:w-9/12 w-full lg:col-span-9">
          {product.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center space-y-4">
              <p className="text-lg font-medium text-gray-700">No products match your filters.</p>
              <Link
                href="/shop"
                className="inline-block rounded-lg bg-[#81b03f] px-5 py-2 text-sm font-semibold text-white hover:bg-[#6d9434] transition"
              >
                Reset Filters
              </Link>
            </div>
          ) : (
            <div>
              <div
                className={`grid gap-6 ${
                  view === 'grid'
                    ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
                    : 'grid-cols-1 2xl:grid-cols-2'
                }`}
              >
                {product.map((item) =>
                  view === 'grid' ? (
                    <ProductCards_1 key={item._id} payload={item} />
                  ) : (
                    <ProductCards_2 key={item._id} payload={item} />
                  )
                )}
              </div>

              {meta && (
                <div className="col-span-full flex justify-center pt-4">
                  <Pagination
                    totalPages={meta.totalPages}
                    currentPage={meta.page}
                    currentPageItemCount={product.length}
                    pageLimit={meta.limit}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}
