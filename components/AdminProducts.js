"use client";
import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
export default function AdminProducts({ products, overrides, variants }) {
  const [loadingId, setLoadingId] = useState(null);
  const router = useRouter();
  async function handleSavePrice(productId, e) {
    e.preventDefault();
    setLoadingId(`price-${productId}`);
    const formData = new FormData(e.target);
    const price = formData.get("price");
    await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, price })
    });
    setLoadingId(null);
    router.refresh();
  }
  async function handleSaveStock(productId, variantId, e) {
    e.preventDefault();
    setLoadingId(`stock-${variantId}`);
    const formData = new FormData(e.target);
    const stock = formData.get("stock");
    await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, variantId, stock })
    });
    setLoadingId(null);
    router.refresh();
  }
  return (
    <div className="glass-card p-6 col-span-1 md:col-span-2">
      <h2 className="text-xl mb-6 font-semibold lowercase">manage products</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-(--line) text-(--ink-muted) text-sm lowercase">
              <th className="pb-3 font-normal">product</th>
              <th className="pb-3 font-normal w-24">base price</th>
              <th className="pb-3 font-normal w-40">override price</th>
              <th className="pb-3 font-normal w-32">variant</th>
              <th className="pb-3 font-normal w-48">stock & actions</th>
            </tr>
          </thead>
          {products.map(p => {
            const pVariants = variants.filter(v => v.productId === p.id);
            const override = overrides.find(o => o.productId === p.id);
            if (pVariants.length === 0) return null;
            return (
              <tbody key={p.id} className="border-b border-(--line) last:border-0">
                {pVariants.map((v, i) => (
                  <tr key={v.id} className={i !== 0 ? "border-t border-(--line)/30" : ""}>
                    {i === 0 && (
                      <>
                        <td rowSpan={pVariants.length} className="py-4 align-top">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/5 rounded flex items-center justify-center p-1 relative shrink-0">
                              <Image src={p.image} alt={p.title} fill className="object-contain" />
                            </div>
                            <span className="text-sm line-clamp-2 max-w-50 font-medium">{p.title}</span>
                          </div>
                        </td>
                        <td rowSpan={pVariants.length} className="py-4 text-sm align-top">${p.price}</td>
                        <td rowSpan={pVariants.length} className="py-4 align-top">
                          <form id={`form-price-${p.id}`} onSubmit={(e) => handleSavePrice(p.id, e)} className="flex items-center gap-2">
                            <input 
                              type="number" 
                              name="price" 
                              step="0.01"
                              defaultValue={override?.price ?? ""} 
                              placeholder={p.price}
                              className="w-16 bg-(--bg) border border-(--line) rounded px-2 py-1 text-sm focus:outline-none focus:border-(--trace)"
                            />
                            <button 
                              type="submit" 
                              disabled={loadingId === `price-${p.id}`}
                              className="text-xs bg-(--surface-2) border border-(--line) text-white px-2 py-1.5 rounded hover:border-(--trace) disabled:opacity-50 transition-colors lowercase"
                            >
                              {loadingId === `price-${p.id}` ? "..." : "save"}
                            </button>
                          </form>
                        </td>
                      </>
                    )}
                    <td className="py-4 align-middle">
                      <span className="text-xs text-(--ink-muted) font-mono-custom bg-white/5 px-2 py-1 rounded lowercase">
                        {v.combo && v.combo !== "{}" ? Object.entries(JSON.parse(v.combo)).map(([k, val]) => `${val}`).join(" / ") : "default"}
                      </span>
                    </td>
                    <td className="py-4 align-middle">
                      <form id={`form-stock-${v.id}`} onSubmit={(e) => handleSaveStock(p.id, v.id, e)} className="flex items-center gap-2">
                        <input 
                          type="number" 
                          name="stock" 
                          defaultValue={v.stock ?? ""} 
                          placeholder="0"
                          className="w-16 bg-(--bg) border border-(--line) rounded px-2 py-1 text-sm focus:outline-none focus:border-(--trace)"
                        />
                        <button 
                          type="submit" 
                          disabled={loadingId === `stock-${v.id}`}
                          className="text-xs bg-(--trace) text-(--bg) px-3 py-1.5 rounded hover:bg-(--trace-dark) disabled:opacity-50 transition-colors lowercase"
                        >
                          {loadingId === `stock-${v.id}` ? "saving..." : "save"}
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            );
          })}
        </table>
      </div>
    </div>
  );
}
