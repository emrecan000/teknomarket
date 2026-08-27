import ProductsBrowser from "@/components/ProductsBrowser";
import HeroScrollManager from "@/components/HeroScrollManager";
import { prisma } from "@/lib/prisma";
import { Package, Grid } from "lucide-react";
export default async function Home() {
  const res = await fetch("https://fakestoreapi.com/products");
  let products = await res.json();
  const overrides = await prisma.productOverride.findMany();
  const reviewsAggr = await prisma.review.groupBy({
    by: ['productId'],
    _avg: { rating: true },
    _count: { rating: true }
  });
  products = products.map(p => {
    const override = overrides.find(o => o.productId === p.id);
    if (override) {
      if (override.price !== null) p.price = override.price;
      if (override.stock !== null) p.stock = override.stock;
    }
    const ratingStats = reviewsAggr.find(r => r.productId === p.id);
    p.rating = ratingStats ? { rate: ratingStats._avg.rating, count: ratingStats._count.rating } : null;
    return p;
  });
  const categories = [...new Set(products.map((p) => p.category))];
  return (
    <div className="relative min-h-screen flex flex-col pt-10">
      <HeroScrollManager />
      <section className="relative min-h-[85vh] px-4 sm:px-12 flex flex-col items-center justify-center text-center pb-24">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-(--line-strong) bg-white/5 backdrop-blur-md mb-8">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
          <span className="text-xs font-medium tracking-wide text-indigo-200">
            Next Generation Tech
          </span>
        </div>
        <h1 className="text-6xl sm:text-8xl font-black tracking-tighter mb-6 max-w-4xl mx-auto leading-[1.05] lowercase">
          discover <br/>
          <span className="text-gradient">the future.</span>
        </h1>
        <p className="text-lg sm:text-xl text-(--ink-muted) max-w-2xl mx-auto mb-12 font-medium lowercase">
          stay ahead of the curve.
        </p>
        <div className="flex gap-8 sm:gap-16 justify-center">
          <div className="flex flex-col items-center">
            <Package className="w-6 h-6 text-indigo-400 mb-2 opacity-80" />
            <span className="text-3xl sm:text-4xl font-bold">{products.length}</span>
            <span className="text-xs font-semibold text-(--ink-muted) tracking-widest mt-1 lowercase">products</span>
          </div>
          <div className="w-px bg-(--line-strong) h-16 self-center" />
          <div className="flex flex-col items-center">
            <Grid className="w-6 h-6 text-purple-400 mb-2 opacity-80" />
            <span className="text-3xl sm:text-4xl font-bold">{categories.length}</span>
            <span className="text-xs font-semibold text-(--ink-muted) tracking-widest mt-1 lowercase">categories</span>
          </div>
        </div>
      </section>
      <div id="products-section" className="scroll-reveal">
        <ProductsBrowser initialProducts={products} categories={categories} />
      </div>
    </div>
  );
}