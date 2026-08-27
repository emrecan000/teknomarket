"use client";
import { useState, useEffect } from "react";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";
export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, totalPrice, clearCart } = useCart();
  const [checkedOut, setCheckedOut] = useState(false);
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState(null);
  const [checkingCode, setCheckingCode] = useState(false);
  const router = useRouter();
  const [countries, setCountries] = useState([]);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("new");
  const [newCountryId, setNewCountryId] = useState("");
  const [newAddressText, setNewAddressText] = useState("");
  const [saveAddressToProfile, setSaveAddressToProfile] = useState(true);
  useEffect(() => {
    async function loadData() {
      try {
        const cRes = await fetch("/api/countries");
        if (cRes.ok) setCountries(await cRes.json());
        const aRes = await fetch("/api/user/addresses");
        if (aRes.ok) {
          const addrs = await aRes.json();
          setSavedAddresses(addrs);
          const defaultAddr = addrs.find(a => a.isDefault) || addrs[0];
          if (defaultAddr) setSelectedAddressId(defaultAddr.id);
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadData();
  }, []);
  const discountAmount = discount?.valid ? discount.amount : 0;
  let shippingCost = 0;
  let selectedCountry = null;
  if (selectedAddressId === "new") {
    selectedCountry = countries.find(c => c.id === Number(newCountryId));
  } else {
    const addr = savedAddresses.find(a => a.id === Number(selectedAddressId));
    selectedCountry = addr?.country;
  }
  if (selectedCountry) {
    shippingCost = selectedCountry.shippingRate;
  }
  const finalTotal = Math.max(totalPrice - discountAmount, 0) + shippingCost;
  const canCheckout = selectedAddressId === "new" ? (newCountryId && newAddressText.trim() !== "") : !!selectedAddressId;
  async function handleApplyCode() {
    setCheckingCode(true);
    const res = await fetch("/api/discount/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, cartTotal: totalPrice }),
    });
    const result = await res.json();
    setDiscount(result);
    setCheckingCode(false);
  }
  async function handleCheckout() {
    if (!canCheckout) return;
    setLoading(true);
    let finalAddressId = null;
    if (selectedAddressId === "new") {
      // Save new address if requested
      if (saveAddressToProfile) {
        const res = await fetch("/api/user/addresses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ countryId: newCountryId, addressText: newAddressText, isDefault: true })
        });
        if (res.ok) {
          const newAddr = await res.json();
          finalAddressId = newAddr.id;
        }
      }
    } else {
      finalAddressId = Number(selectedAddressId);
    }
    await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: cart,
        total: finalTotal,
        discountCode: discount?.valid ? code.toUpperCase() : null,
        discountAmount,
        shippingCost,
        addressId: finalAddressId,
      }),
    });
    setLoading(false);
    setCheckedOut(true);
    clearCart();
  }
  if (checkedOut) {
    return (
      <div className="text-center py-16">
        <p className="font-mono-custom text-xs tracking-widest text-(--trace) mb-2 lowercase">order confirmed</p>
        <h1 className="text-2xl font-semibold mb-2 lowercase">your order has been placed</h1>
        <p className="text-(--ink-muted) mb-8 lowercase">saved to the database</p>
        <div className="flex gap-3 justify-center">
          <button onClick={() => router.push("/")} className="font-mono-custom text-sm bg-(--trace) text-(--bg) px-5 py-2.5 rounded hover:bg-(--trace-dark) transition-colors lowercase">
            continue shopping
          </button>
          <button onClick={() => router.push("/orders")} className="font-mono-custom text-sm border border-(--line) px-5 py-2.5 rounded hover:border-(--trace) transition-colors lowercase">
            my orders
          </button>
        </div>
      </div>
    );
  }
  if (cart.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="font-mono-custom text-xs tracking-widest text-(--ink-muted) mb-2 lowercase">cart is empty</p>
        <p className="text-(--ink-muted) lowercase">you haven&apos;t added any products yet.</p>
      </div>
    );
  }
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight mb-6 lowercase">my cart</h1>
      <div className="bg-(--surface) border border-(--line) rounded-lg divide-y divide-(--line)">
        {cart.map((item) => (
          <div key={item.cartKey} className="flex items-center gap-4 p-4">
            <div className="pcb-grid w-16 h-16 rounded bg-(--bg) flex items-center justify-center shrink-0">
              <img src={item.image} alt={item.title} className="w-12 h-12 object-contain" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-sm font-medium truncate">{item.title}</h2>
              {item.variantLabel && (
                <p className="font-mono-custom text-[11px] text-(--ink-muted) lowercase">
                  {item.variantLabel}
                </p>
              )}
              <p className="font-mono-custom text-sm text-(--trace) font-semibold">
                ${item.price.toFixed(2)}
              </p>
            </div>
            <div className="flex items-center gap-2 font-mono-custom">
              <button onClick={() => updateQuantity(item.cartKey, item.quantity - 1)} className="w-7 h-7 border border-(--line) rounded hover:border-(--trace) transition-colors">−</button>
              <span className="w-6 text-center">{item.quantity}</span>
              <button onClick={() => updateQuantity(item.cartKey, item.quantity + 1)} className="w-7 h-7 border border-(--line) rounded hover:border-(--trace) transition-colors">+</button>
            </div>
            <button onClick={() => removeFromCart(item.cartKey)} className="font-mono-custom text-xs text-(--ink-muted) hover:text-red-500 transition-colors lowercase">
              remove
            </button>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        {/* Discount Code */}
        <div className="bg-(--surface) border border-(--line) rounded-lg p-5">
          <p className="font-mono-custom text-[11px] tracking-wide text-(--ink-muted) lowercase mb-2">
            discount code
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="enter code"
              className="flex-1 bg-(--bg) border border-(--line) rounded px-3 py-2 text-sm font-mono-custom lowercase focus:outline-none focus:border-(--trace)"
            />
            <button
              onClick={handleApplyCode}
              disabled={checkingCode || !code}
              className="font-mono-custom text-xs bg-(--trace) text-(--bg) px-4 py-2 rounded hover:bg-(--trace-dark) transition-colors disabled:opacity-40 lowercase"
            >
              {checkingCode ? "checking..." : "apply"}
            </button>
          </div>
          {discount && (
            <p
              className={`font-mono-custom text-xs mt-2 lowercase ${
                discount.valid ? "text-(--trace)" : "text-red-500"
              }`}
            >
              {discount.valid ? "✓ " : "✕ "}
              {discount.message}
            </p>
          )}
        </div>
        {/* Shipping details */}
        <div className="bg-(--surface) border border-(--line) rounded-lg p-5">
          <p className="font-mono-custom text-[11px] tracking-wide text-(--ink-muted) lowercase mb-3">
            shipping address
          </p>
          {savedAddresses.length > 0 && (
            <select
              value={selectedAddressId}
              onChange={(e) => setSelectedAddressId(e.target.value)}
              className="w-full bg-(--bg) border border-(--line) rounded px-3 py-2 text-sm focus:outline-none focus:border-(--trace) mb-3"
            >
              {savedAddresses.map(addr => (
                <option key={addr.id} value={addr.id}>
                  {addr.country.name} - {addr.addressText.substring(0, 30)}...
                </option>
              ))}
              <option value="new">+ enter new address</option>
            </select>
          )}
          {selectedAddressId === "new" && (
            <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
              <select
                value={newCountryId}
                onChange={(e) => setNewCountryId(e.target.value)}
                className="w-full bg-(--bg) border border-(--line) rounded px-3 py-2 text-sm focus:outline-none focus:border-(--trace)"
              >
                <option value="" disabled>select country...</option>
                {countries.map(c => (
                  <option key={c.id} value={c.id}>{c.name} (${c.shippingRate})</option>
                ))}
              </select>
              <textarea 
                placeholder="full address (street, city, zip code)"
                value={newAddressText}
                onChange={(e) => setNewAddressText(e.target.value)}
                rows={2}
                className="w-full bg-(--bg) border border-(--line) rounded px-3 py-2 text-sm focus:outline-none focus:border-(--trace) resize-none"
              />
              <label className="flex items-center gap-2 text-xs text-(--ink-muted) cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={saveAddressToProfile}
                  onChange={(e) => setSaveAddressToProfile(e.target.checked)}
                  className="accent-(--trace)"
                />
                save address to profile
              </label>
            </div>
          )}
        </div>
      </div>
      <div className="perf-divider bg-(--surface) border border-(--line) rounded-lg p-5 mt-4">
        <div className="flex justify-between text-sm text-(--ink-muted) mb-1 lowercase">
          <span>subtotal</span>
          <span className="font-mono-custom">${totalPrice.toFixed(2)}</span>
        </div>
        {discountAmount > 0 && (
          <div className="flex justify-between text-sm text-(--trace) mb-1 lowercase">
            <span>discount</span>
            <span className="font-mono-custom">−${discountAmount.toFixed(2)}</span>
          </div>
        )}
        {shippingCost > 0 && (
          <div className="flex justify-between text-sm text-(--ink-muted) mb-1 lowercase">
            <span>shipping ({selectedCountry?.name})</span>
            <span className="font-mono-custom">+${shippingCost.toFixed(2)}</span>
          </div>
        )}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-(--line)">
          <span className="text-lg font-semibold lowercase">
            total <span className="font-mono-custom text-2xl ml-2">${finalTotal.toFixed(2)}</span>
          </span>
          <button
            onClick={handleCheckout}
            disabled={loading || !canCheckout}
            className="font-mono-custom text-sm bg-(--trace) text-(--bg) px-6 py-3 rounded hover:bg-(--trace-dark) transition-colors disabled:opacity-50 lowercase"
          >
            {loading ? "processing..." : "checkout"}
          </button>
        </div>
      </div>
    </div>
  );
}