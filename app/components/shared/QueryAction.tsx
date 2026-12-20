'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Search, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { useCallback, useState, useEffect } from 'react';

interface QueryActionProps {
  isRange?: boolean;
  isFilter?: boolean;
  isSearch?: boolean;
}

export default function QueryAction({
  isRange = true,
  isFilter = true,
  isSearch = true,
}: QueryActionProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [focused, setFocused] = useState<string | null>(null);

  const initialSearch = searchParams.get('searchTerm') || '';
  const sort = searchParams.get('sort') || '';
  const range = Number(searchParams.get('range') || 0);

  const [searchInput, setSearchInput] = useState(initialSearch);

  const updateQuery = useCallback(
    (key: string, value: string | number) => {
      const params = new URLSearchParams(searchParams.toString());
      if (!value) {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
      const queryString = params.toString();
      router.push(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams]
  );

  useEffect(() => {
    const current = searchParams.get('searchTerm') || '';
    if (searchInput === current) return;

    const handler = setTimeout(() => {
      updateQuery('searchTerm', searchInput);
    }, 450);

    return () => clearTimeout(handler);
  }, [searchInput, searchParams, updateQuery]);

  const rangePercent =
    range > 0 ? (Math.min(1000, Math.max(10, range)) / 1000) * 100 : 100;

  return (
    <div className="w-full">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        {isSearch && (
          <div
            className={`
              group relative flex flex-1 items-center overflow-hidden
              rounded-xl border bg-white transition-all duration-200
              ${focused === 'search'
                ? 'border-[#81b03f] shadow-md shadow-[#81b03f]/20 ring-4 ring-[#81b03f]/10'
                : 'border-slate-200 shadow-sm hover:border-slate-300 hover:shadow-md hover:shadow-slate-50'
              }
            `}
          >
            <Search
              size={16}
              className={`absolute left-3.5 shrink-0 transition-colors duration-150 ${
                focused === 'search' ? 'text-[#81b03f]' : 'text-[#81b03f]/70'
              }`}
            />
            <input
              type="text"
              value={searchInput}
              onFocus={() => setFocused('search')}
              onBlur={() => setFocused(null)}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products..."
              className="
                h-11 w-full bg-transparent pl-9 pr-4 text-sm font-medium
                text-slate-800 placeholder:text-slate-400
                focus:outline-none
              "
            />
            {searchInput && (
              <button
                onClick={() => setSearchInput('')}
                className="absolute right-3 flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-slate-500 hover:bg-slate-300 transition-colors"
              >
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path
                    d="M2 2l6 6M8 2l-6 6"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            )}
          </div>
        )}

        {isFilter && (
          <div
            className={`
              relative shrink-0 overflow-hidden rounded-xl border bg-white transition-all duration-200
              ${focused === 'sort'
                ? 'border-[#81b03f] shadow-md shadow-[#81b03f]/20 ring-4 ring-[#81b03f]/10'
                : 'border-slate-200 shadow-sm hover:border-slate-300 hover:shadow-md hover:shadow-slate-50'
              }
            `}
          >
            <ArrowUpDown
              size={15}
              className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-150 ${
                focused === 'sort' ? 'text-[#81b03f]' : 'text-slate-400'
              }`}
            />
            <select
              value={sort}
              onFocus={() => setFocused('sort')}
              onBlur={() => setFocused(null)}
              onChange={(e) => updateQuery('sort', e.target.value)}
              className="
                h-11 w-full cursor-pointer appearance-none bg-transparent
                pl-9 pr-8 text-sm font-medium text-slate-700
                focus:outline-none sm:w-44
              "
            >
              <option value="">Sort: Popular</option>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Name A-Z</option>
            </select>
            <svg
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
            >
              <path
                d="M2.5 4.5L6 8L9.5 4.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}
      </div>

      {isRange && (
        <div className="mt-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <SlidersHorizontal size={13} />
              <span>Price Range</span>
            </div>
            <div className="flex items-center gap-1.5">
              {range > 0 && (
                <button
                  type="button"
                  onClick={() => updateQuery('range', 0)}
                  className="text-[10px] font-semibold text-[#81b03f] hover:underline"
                >
                  Reset
                </button>
              )}
              <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                {range > 0 ? `≤ ৳ ${range.toLocaleString()}` : 'All prices'}
              </span>
            </div>
          </div>

          <div className="relative flex items-center">
            <div className="relative h-1.5 w-full rounded-full bg-slate-100">
              <div
                className="absolute left-0 top-0 h-full rounded-full bg-linear-to-r from-[#81b03f] to-[#5a7d2c] transition-all duration-100"
                style={{ width: `${rangePercent}%` }}
              />
            </div>
            <input
              type="range"
              min={10}
              max={1000}
              value={range}
              onChange={(e) => updateQuery('range', e.target.value)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </div>

          <div className="mt-1.5 flex justify-between text-[10px] font-medium text-slate-400">
            <span>৳ 10</span>
            <span>৳ 1000</span>
          </div>
        </div>
      )}
    </div>
  );
}
