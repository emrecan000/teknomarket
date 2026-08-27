"use client";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { getVariantConfig } from "@/lib/variants";
import dynamic from "next/dynamic";
const VariantModal = dynamic(() => import("@/components/VariantModal"));
export default function AddToCartButton({ product }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [added, setAdded] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const hasVariants = !!getVariantConfig(product.category);
  function handleClick() {
    if (hasVariants) {
      setShowModal(true);
    } else {
      confirmAdd({});
    }
  }
  function confirmAdd({ variantLabel, finalPrice }) {
    addToCart(product, { variantLabel, finalPrice });
    showToast(`"${product.title.slice(0, 30)}..." added to cart`);
    setAdded(true);
    setShowModal(false);
    setTimeout(() => setAdded(false), 1500);
  }
  return (
    <>
      <div className="perf-divider flex items-center justify-between">
        <span className="font-mono-custom text-3xl font-semibold">
          ${product.price.toFixed(2)}
        </span>
        <button
          onClick={handleClick}
          className={`font-mono-custom text-sm px-6 py-3 rounded transition-all active:scale-95 lowercase ${
            added ? "bg-(--amber) text-(--bg)" : "bg-(--trace) text-(--bg) hover:bg-(--trace-dark)"
          }`}
        >
          {added ? "✓ added" : hasVariants ? "select options" : "add to cart"}
        </button>
      </div>
      {showModal && (
        <VariantModal product={product} onConfirm={confirmAdd} onClose={() => setShowModal(false)} />
      )}
    </>
  );
}