"use client";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { ShoppingBag, Hexagon } from "lucide-react";
export default function Navbar({ session }) {
  const { totalItems, openDrawer } = useCart();
  return (
    <nav className="sticky top-0 z-30 bg-(--bg)/60 backdrop-blur-2xl border-b border-(--line) py-3">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-(--surface-2) border border-(--line-strong) group-hover:border-indigo-500/50 transition-colors">
            <Hexagon className="w-5 h-5 text-white" />
            <div className="absolute inset-0 bg-indigo-500 blur-md opacity-0 group-hover:opacity-20 transition-opacity" />
          </div>
          <span className="font-bold tracking-tight text-lg text-white">
            TeknoMarket
          </span>
        </Link>
        <div className="flex items-center gap-6">
          {session?.user?.role === "admin" ? (
            <>
              <Link href="/admin" className="text-sm font-medium text-(--ink-muted) hover:text-white transition-colors hidden sm:block">admin dashboard</Link>
            </>
          ) : (
            <>
              {session?.user ? (
                <Link href="/profile" className="text-sm font-medium text-(--ink-muted) hover:text-white transition-colors hidden sm:block">profile</Link>
              ) : (
                <Link href="/login" className="text-sm font-medium text-(--ink-muted) hover:text-white transition-colors hidden sm:block">login</Link>
              )}
              <button
                onClick={openDrawer}
                className="relative flex items-center justify-center w-10 h-10 rounded-full bg-(--surface-2) border border-(--line-strong) hover:bg-white hover:text-black transition-all group"
              >
                <ShoppingBag className="w-4 h-4 transition-transform group-hover:scale-110" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-indigo-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center shadow-md">
                    {totalItems}
                  </span>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}