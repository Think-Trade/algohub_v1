"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition, useState, useEffect, useRef } from "react";
import { Search, SlidersHorizontal, ChevronDown } from "lucide-react";

const sortOptions = [
  { value: "popular", label: "Most Popular" },
  { value: "newest", label: "Newest Releases" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "free", label: "Free Tools Only" },
];

export function StoreFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentSortValue = searchParams.get("sort") || "popular";
  const currentSortLabel = sortOptions.find(opt => opt.value === currentSortValue)?.label || "Most Popular";

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
  }, [searchParams]);

  // Use a simple debounce for typing so we don't spam requests
  useEffect(() => {
    const handler = setTimeout(() => {
      if (search !== (searchParams.get("search") || "")) {
        const params = new URLSearchParams(searchParams);
        if (search) {
          params.set("search", search);
        } else {
          params.delete("search");
        }
        params.set("page", "1");
        
        startTransition(() => {
          router.replace(`${pathname}?${params.toString()}`, { scroll: false });
        });
      }
    }, 400);

    return () => clearTimeout(handler);
  }, [search, pathname, router, searchParams]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSort(sort: string) {
    setIsDropdownOpen(false);
    const params = new URLSearchParams(searchParams);
    if (sort && sort !== "popular") {
      params.set("sort", sort);
    } else {
      params.delete("sort");
    }
    params.set("page", "1");

    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    });
  }

  return (
    <div className={`mb-8 flex flex-col gap-4 sm:flex-row sm:items-center ${isPending ? 'opacity-70' : ''} transition-opacity`}>
      {/* Search Input */}
      <div className="relative flex-1">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
          <Search className="size-5 text-black/40" />
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search..."
          className="w-full border-2 border-black bg-white py-3 pl-12 pr-4 font-bold text-black shadow-[4px_4px_0_#000] focus:outline-none focus:ring-2 focus:ring-[#ffc900] transition-all"
        />
      </div>

      {/* Custom Sort Dropdown */}
      <div className="relative min-w-[220px]" ref={dropdownRef}>
        <button
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="flex w-full items-center justify-between border-2 border-black bg-white py-3 pl-4 pr-4 font-bold text-black shadow-[4px_4px_0_#000] focus:outline-none focus:ring-2 focus:ring-[#23a094] transition-all"
        >
          <div className="flex items-center gap-3">
            <SlidersHorizontal className="size-5 text-black/40" />
            <span>{currentSortLabel}</span>
          </div>
          <ChevronDown className={`size-5 text-black transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
        </button>

        {isDropdownOpen && (
          <div className="absolute left-0 right-0 top-full z-50 mt-2 border-2 border-black bg-white shadow-[6px_6px_0_#000]">
            <ul className="flex flex-col py-1">
              {sortOptions.map((option) => (
                <li key={option.value}>
                  <button
                    onClick={() => handleSort(option.value)}
                    className={`w-full text-left px-4 py-2 font-bold transition-colors ${
                      currentSortValue === option.value
                        ? "bg-[#ffc900] text-black"
                        : "text-black/70 hover:bg-[#f7f0e6] hover:text-black"
                    }`}
                  >
                    {option.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
