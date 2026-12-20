'use client'

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { navItems } from "../../header/navitems";
import { useAppDispatch } from "@/app/redux/hooks/hook";
import { setSearchModal } from "@/app/redux/features/modal/modalSlice";

export default function SearchField() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  const filteredRoutes = useMemo(() => {
    if (!debouncedQuery.trim()) return [];

    return navItems.filter((route) =>
      route.name.toLowerCase().includes(debouncedQuery.toLowerCase())
    );
  }, [debouncedQuery]);

  const handleNavigate = (path: string) => {
    router.push(path);
    dispatch(setSearchModal(false));
    setQuery("");
  };

  const handleProductSearch = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    handleNavigate(`/shop?searchTerm=${encodeURIComponent(trimmed)}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" && filteredRoutes.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev === null || prev === filteredRoutes.length - 1 ? 0 : prev + 1
      );
      return;
    }

    if (e.key === "ArrowUp" && filteredRoutes.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev === null || prev === 0 ? filteredRoutes.length - 1 : prev - 1
      );
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex !== null && filteredRoutes[activeIndex]) {
        handleNavigate(filteredRoutes[activeIndex].href);
      } else {
        handleProductSearch();
      }
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Search organic products or pages..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(null);
          }}
          onKeyDown={handleKeyDown}
          className="flex-1 border border-[#81b03f]/40 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-green-500"
        />
        <button
          type="button"
          onClick={handleProductSearch}
          disabled={!query.trim()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#81b03f] px-4 py-2 text-sm font-semibold text-white hover:bg-[#6d9434] disabled:opacity-50 transition"
        >
          <Search size={16} />
          Search
        </button>
      </div>

      {debouncedQuery.trim() && (
        <div className="mt-3 bg-white border border-gray-100 rounded-lg shadow-lg overflow-hidden">
          <button
            type="button"
            onClick={handleProductSearch}
            className="w-full text-left px-4 py-2.5 text-sm font-medium text-[#81b03f] bg-emerald-50/50 hover:bg-emerald-50 border-b border-gray-100 transition"
          >
            Search shop products for &ldquo;{debouncedQuery.trim()}&rdquo; →
          </button>

          {filteredRoutes.map((route, index) => (
            <button
              key={route.href}
              type="button"
              onClick={() => handleNavigate(route.href)}
              className={`w-full text-left px-4 py-2 text-sm transition ${
                index === activeIndex
                  ? "bg-green-50 text-green-600"
                  : "hover:bg-gray-100 text-gray-700"
              }`}
            >
              Page: {route.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
