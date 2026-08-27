"use client";
import { useState } from "react";
import ProductCard from "@/components/ProductCard";
import CategoryFilter from "@/components/CategoryFilter";
import SearchBar from "@/components/SearchBar";
import { PackageSearch } from "lucide-react";
export default function ProductsBrowser({ initialProducts, categories }) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const filtered = initialProducts.filter((p) => {
    const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });
  const sorted = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case "price-asc": return a.price - b.price;
      case "price-desc": return b.price - a.price;
      case "alpha-asc": return a.title.localeCompare(b.title);
      case "alpha-desc": return b.title.localeCompare(a.title);
      case "rating-desc": return (b.rating?.rate || 0) - (a.rating?.rate || 0);
      default: return 0;
    }
  });
  return (
    <div>
      <div className="sticky top-16 z-10 bg-(--bg)/95 backdrop-blur py-3 mb-2 border-b border-(--line)">
        <SearchBar value={search} onChange={setSearch} />
        <CategoryFilter categories={categories} selected={selectedCategory} onSelect={setSelectedCategory} />
        <div className="mt-4 flex items-center justify-end px-2">
          <div className="flex items-center gap-2">
            <label className="text-[11px] font-mono-custom tracking-wider text-(--ink-muted) uppercase">sort by</label>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-(--surface) border border-(--line) rounded px-3 py-1.5 text-sm focus:outline-none focus:border-(--trace) cursor-pointer"
            >
              <option value="default">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="alpha-asc">Alphabetical: A-Z</option>
              <option value="alpha-desc">Alphabetical: Z-A</option>
              <option value="rating-desc">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>
      {sorted.length === 0 ? (
        <div className="text-center py-20 flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6 float-slow">
            <PackageSearch className="w-10 h-10 text-(--ink-muted)" />
          </div>
          <p className="text-lg font-medium tracking-wide">
            No results found
          </p>
          <p className="text-(--ink-muted) mt-2 text-sm">
            Try a different search term or category.
          </p>
        </div>
      ) : (
        <div
          key={`${selectedCategory}-${search}-${sortBy}`}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 mt-5"
        >
          {sorted.map((product, index) => (
            <div
              key={product.id}
              className="fade-up-item"
              style={{ animationDelay: `${Math.min(index * 40, 400)}ms` }}
            >
              <ProductCard product={product} priority={index < 4} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}