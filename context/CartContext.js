"use client";
import { createContext, useContext, useEffect, useState } from "react";
const CartContext = createContext();
function getCartKey(id, variantLabel) {
  return variantLabel ? `${id}::${variantLabel}` : `${id}`;
}
export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  useEffect(() => {
    const stored = localStorage.getItem("cart");
    if (stored) setCart(JSON.parse(stored));
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart, loaded]);
  function addToCart(product, options = {}) {
  const { variantLabel, finalPrice, sku } = options;
  const price = finalPrice ?? product.price;
  const cartKey = getCartKey(product.id, variantLabel);
  setCart((prev) => {
    const existing = prev.find((item) => item.cartKey === cartKey);
    if (existing) {
      return prev.map((item) =>
        item.cartKey === cartKey
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    }
    return [
      ...prev,
      {
        cartKey,
        id: product.id,
        title: product.title,
        image: product.image,
        price,
        variantLabel: variantLabel || null,
        sku: sku || null,
        quantity: 1,
      },
    ];
  });
}
  function removeFromCart(cartKey) {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  }
  function updateQuantity(cartKey, quantity) {
    if (quantity < 1) return removeFromCart(cartKey);
    setCart((prev) =>
      prev.map((item) => (item.cartKey === cartKey ? { ...item, quantity } : item))
    );
  }
  function clearCart() {
    setCart([]);
  }
  function openDrawer() {
    setIsDrawerOpen(true);
  }
  function closeDrawer() {
    setIsDrawerOpen(false);
  }
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
export function useCart() {
  return useContext(CartContext);
}