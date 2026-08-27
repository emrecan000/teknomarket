"use client";
import Image from "next/image";
import { useState, useRef } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { getVariantConfig } from "@/lib/variants";
import dynamic from "next/dynamic";
import { ShoppingCart, Settings2 } from "lucide-react";
const VariantModal = dynamic(() => import("@/components/VariantModal"));
export default function ProductCard({ product, priority = false }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [showModal, setShowModal] = useState(false);
  const hasVariants = !!getVariantConfig(product.category);
  const cardRef = useRef(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  function handleAddClick(e) {
    e.preventDefault();
    if (hasVariants) {
      setShowModal(true);
    } else {
      addToCart(product);
      showToast(`"${product.title.slice(0, 30)}..." added to cart`);
    }
  }
  function handleConfirmVariant({ variantLabel, finalPrice }) {
    addToCart(product, { variantLabel, finalPrice });
    showToast(`"${product.title.slice(0, 30)}..." added to cart`);
    setShowModal(false);
  }
  function handleMouseMove(e) {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 10;
    const rotateX = ((y / rect.height) - 0.5) * -10;
    setRotation({ x: rotateX, y: rotateY });
  }
  function handleMouseEnter() {
    setIsHovering(true);
  }
  function handleMouseLeave() {
    setIsHovering(false);
    setRotation({ x: 0, y: 0 });
  }
  return (
    <div 
      style={{ perspective: "1000px" }}
      className="h-full scroll-reveal"
    >
      <div 
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
          transition: isHovering ? 'none' : 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)'
        }}
        className="glass-card group relative p-5 flex flex-col h-full transform-style-3d cursor-pointer"
      >
        {isHovering && (
           <div 
             className="pointer-events-none absolute inset-0 z-20 rounded-xl"
             style={{
                background: `radial-gradient(circle at ${((rotation.y / 10) + 0.5) * 100}% ${((-rotation.x / 10) + 0.5) * 100}%, rgba(255,255,255,0.15) 0%, transparent 60%)`,
             }}
           />
        )}
        <Link href={`/product/${product.id}`} className="flex-1 flex flex-col z-10">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold tracking-widest text-(--ink-muted) bg-(--surface-2) px-3 py-1 rounded-full border border-(--line)">
              {product.category}
            </span>
            {product.rating && (
              <div className="flex items-center gap-1 text-[10px] text-amber-400">
                <span className="font-bold">{product.rating.rate.toFixed(1)}</span>
                <span>★</span>
                <span className="text-(--ink-muted) ml-1">({product.rating.count})</span>
              </div>
            )}
          </div>
          <div className="relative w-full aspect-square mb-6 overflow-hidden rounded-lg bg-white/5 flex items-center justify-center p-4">
            <Image
              src={product.image}
              alt={product.title}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              fill
              className="object-contain p-2 mix-blend-screen transition-transform duration-700 group-hover:scale-110"
              priority={priority}
            />
          </div>
          <h2 className="text-sm font-semibold leading-relaxed line-clamp-2 min-h-11 text-(--ink) transition-colors group-hover:text-indigo-400">
            {product.title}
          </h2>
        </Link>
        <div className="flex items-center justify-between mt-auto z-10 pt-5 border-t border-(--line-strong)">
          <span className="font-bold text-lg text-white">
            ${product.price.toFixed(2)}
          </span>
          <button
            onClick={handleAddClick}
            className="flex items-center justify-center w-10 h-10 bg-white text-black rounded-full hover:bg-indigo-500 hover:text-white transition-all active:scale-95 shadow-md"
          >
            {hasVariants ? <Settings2 className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
          </button>
        </div>
      </div>
      {showModal && (
        <VariantModal
          product={product}
          onConfirm={handleConfirmVariant}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}