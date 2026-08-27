import { Search } from "lucide-react";
export default function SearchBar({ value, onChange }) {
  return (
    <div className="relative mb-6">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-(--ink-muted)" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search products..."
        className="w-full bg-(--surface) border border-(--line-strong) rounded-xl pl-12 pr-4 py-3 text-base text-white placeholder:text-(--ink-muted) focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all shadow-sm"
      />
    </div>
  );
}