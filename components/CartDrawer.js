"use client";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { X, ShoppingBag, Plus, Minus, ArrowRight } from "lucide-react";
export default function CartDrawer() {
  const { cart, updateQuantity, totalPrice, isDrawerOpen, closeDrawer } = useCart();
  const dialogRef = useRef(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isDrawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isDrawerOpen && dialog.open) {
      dialog.close();
    }
  }, [isDrawerOpen]);
  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) {
      closeDrawer();
    }
  };
  return (
    <dialog
      ref={dialogRef}
      onClose={closeDrawer}
      onClick={handleBackdropClick}
      className="drawer-dialog p-0 w-full sm:w-100 bg-transparent"
    >
      <div className="flex flex-col h-dvh bg-(--surface)/90 backdrop-blur-2xl border-l border-(--line-strong) shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-(--line)">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-5 h-5 text-indigo-400" />
            <h2 className="font-bold tracking-tight text-lg">Your Cart</h2>
          </div>
          <button
            onClick={closeDrawer}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>
        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center min-h-[50vh]">
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
              <ShoppingBag className="w-10 h-10 text-(--ink-muted)" />
            </div>
            <p className="text-xl font-semibold mb-2">Cart is empty</p>
            <p className="text-sm text-(--ink-muted)">Looks like you haven't added anything yet.</p>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto divide-y divide-(--line) p-4">
              {cart.map((item) => (
                <div key={item.cartKey} className="flex items-center gap-4 py-4 group">
                  <div className="relative w-20 h-20 rounded-xl bg-white/5 shrink-0 flex items-center justify-center p-2">
                    <Image src={item.image} alt={item.title} fill sizes="80px" className="object-contain p-2 mix-blend-screen" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold truncate mb-1">{item.title}</h3>
                    {item.variantLabel && (
                      <p className="text-xs text-(--ink-muted) truncate mb-2 bg-white/10 inline-block px-2 py-0.5 rounded-md font-medium">
                        {item.variantLabel}
                      </p>
                    )}
                    <p className="text-sm text-indigo-400 font-bold">
                      ${item.price.toFixed(2)}
                    </p>
                  </div>
                  <div className="flex flex-col items-center gap-1 bg-white/5 p-1 rounded-lg">
                    <button
                      onClick={() => updateQuantity(item.cartKey, item.quantity + 1)}
                      className="w-7 h-7 flex items-center justify-center rounded hover:bg-white/10 transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <span className="w-7 text-center text-xs font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.cartKey, item.quantity - 1)}
                      className="w-7 h-7 flex items-center justify-center rounded hover:bg-white/10 transition-colors"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-6 bg-black/40 border-t border-(--line) backdrop-blur-md">
              <div className="flex justify-between items-end mb-6">
                <span className="text-sm text-(--ink-muted) font-medium">Subtotal</span>
                <span className="text-3xl font-bold">${totalPrice.toFixed(2)}</span>
              </div>
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="flex items-center justify-center gap-2 w-full bg-white text-black font-bold py-4 rounded-xl hover:bg-indigo-50 hover:scale-[1.02] transition-all active:scale-[0.98]"
              >
                Checkout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}