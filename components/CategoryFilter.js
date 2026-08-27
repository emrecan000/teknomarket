export default function CategoryFilter({ categories, selected, onSelect }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onSelect("all")}
        className={`px-4 py-2 text-sm font-medium rounded-full transition-all duration-200 border ${
          selected === "all"
            ? "bg-white text-black border-transparent shadow-[0_0_15px_rgba(255,255,255,0.2)]"
            : "bg-(--surface) border-(--line-strong) text-(--ink-muted) hover:border-indigo-500/50 hover:text-white"
        }`}
      >
        All
      </button>
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onSelect(cat)}
          className={`px-4 py-2 text-sm font-medium rounded-full transition-all duration-200 border ${
            selected === cat
              ? "bg-white text-black border-transparent shadow-[0_0_15px_rgba(255,255,255,0.2)]"
              : "bg-(--surface) border-(--line-strong) text-(--ink-muted) hover:border-indigo-500/50 hover:text-white"
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}