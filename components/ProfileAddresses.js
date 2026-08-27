"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function ProfileAddresses({ initialAddresses, countries }) {
  const [addresses, setAddresses] = useState(initialAddresses);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCountryId, setNewCountryId] = useState("");
  const [newAddressText, setNewAddressText] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  async function handleRemove(id) {
    if (!confirm("Are you sure you want to remove this address?")) return;
    setLoading(true);
    const res = await fetch(`/api/user/addresses?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setAddresses(addresses.filter(a => a.id !== id));
      router.refresh();
    }
    setLoading(false);
  }
  async function handleAdd(e) {
    e.preventDefault();
    if (!newCountryId || !newAddressText.trim()) return;
    setLoading(true);
    const res = await fetch("/api/user/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        countryId: newCountryId,
        addressText: newAddressText,
        isDefault: addresses.length === 0
      })
    });
    if (res.ok) {
      const newAddr = await res.json();
      // To get the country name, we find it from the list
      const countryObj = countries.find(c => c.id === Number(newCountryId));
      setAddresses([{ ...newAddr, country: countryObj }, ...addresses]);
      setShowAddForm(false);
      setNewAddressText("");
      setNewCountryId("");
      router.refresh();
    }
    setLoading(false);
  }
  return (
    <div>
      {addresses.length > 0 ? (
        <ul className="space-y-4 mb-4">
          {addresses.map(addr => (
            <li key={addr.id} className="border-b border-(--line) pb-4 flex justify-between items-start">
              <div>
                <p className="font-medium lowercase">
                  {addr.country.name} {addr.isDefault && <span className="ml-2 text-[10px] bg-(--trace)/20 text-(--trace) px-2 py-0.5 rounded-full">default</span>}
                </p>
                <p className="text-sm text-ink-muted lowercase mt-1 whitespace-pre-line">{addr.addressText}</p>
              </div>
              <button 
                onClick={() => handleRemove(addr.id)}
                disabled={loading}
                className="text-xs text-red-500 hover:text-red-400 font-mono-custom tracking-wider disabled:opacity-50 lowercase"
              >
                remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ink-muted mb-4 lowercase">you have no saved addresses.</p>
      )}
      {showAddForm ? (
        <form onSubmit={handleAdd} className="space-y-3 bg-white/5 p-4 rounded-lg border border-(--line)">
          <select
            value={newCountryId}
            onChange={(e) => setNewCountryId(e.target.value)}
            required
            className="w-full bg-(--bg) border border-(--line) rounded px-3 py-2 text-sm focus:outline-none focus:border-(--trace) lowercase"
          >
            <option value="" disabled>select country...</option>
            {countries.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <textarea 
            placeholder="full address (street, city, zip code)"
            value={newAddressText}
            onChange={(e) => setNewAddressText(e.target.value)}
            required
            rows={2}
            className="w-full bg-(--bg) border border-(--line) rounded px-3 py-2 text-sm focus:outline-none focus:border-(--trace) resize-none lowercase"
          />
          <div className="flex gap-2 justify-end">
            <button 
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs text-(--ink-muted) hover:text-(--ink) px-3 py-2 lowercase tracking-widest font-mono-custom"
            >
              cancel
            </button>
            <button 
              type="submit"
              disabled={loading}
              className="bg-(--trace) text-(--bg) px-4 py-2 rounded text-xs font-mono-custom hover:bg-(--trace-dark) disabled:opacity-50 lowercase tracking-widest"
            >
              save
            </button>
          </div>
        </form>
      ) : (
        <button 
          onClick={() => setShowAddForm(true)}
          className="text-sm text-(--trace) hover:text-(--trace-dark) lowercase font-mono-custom tracking-wider"
        >
          + add new address
        </button>
      )}
    </div>
  );
}
