import Link from 'next/link';
import { TCategory } from '@/app/redux/types/TCategory';

interface CategoryItemsProps {
  title: string;
  payload: TCategory[];
}

export default function CategoryItems({ payload = [], title }: CategoryItemsProps) {
  return (
    <div className="py-4">
      <h2 className="text-xl font-semibold py-2 uppercase border-b border-gray-200">{title}</h2>
      <div className="pt-2 divide-y divide-gray-100">
        {payload?.map((item: TCategory) => (
          <Link
            key={item._id}
            href={`/categories/${item.slug}`}
            className="flex justify-between items-center gap-2 py-2 text-gray-700 hover:text-[#81b03f] transition-colors"
          >
            <h3 className="text-sm font-medium">{item.name}</h3>
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-600">
              {item.productCount}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
