"use client";
import { useState, useEffect, useRef } from "react";
import { X, Check, ShoppingBag } from "lucide-react";
import {
  getVariantConfig,
  getDefaultSelections,
  buildVariantLabel,
  calculatePrice,
  findVariantRecord,
} from "@/lib/variants";
export default function VariantModal({ product, onConfirm, onClose }) {
  const config = getVariantConfig(product.category);
  const [selections, setSelections] = useState(getDefaultSelections(config));
  const [variantRecords, setVariantRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const dialogRef = useRef(null);
  useEffect(() => {
    async function loadVariants() {
      const res = await fetch(`/api/products/${product.id}/variants`);
      const data = await res.json();
      setVariantRecords(data);
      setLoading(false);
    }
    loadVariants();
  }, [product.id]);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);
  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.close();
    }
    setTimeout(onClose, 300);
  };
  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) {
      handleClose();
    }
  };
  const finalPrice = calculatePrice(product.price, config, selections);
  const currentRecord = findVariantRecord(variantRecords, selections);
  const isAvailable = currentRecord?.active && currentRecord?.stock > 0;
  const stockCount = currentRecord?.stock ?? 0;
  function handleSelect(groupName, value) {
    setSelections((prev) => ({ ...prev, [groupName]: value }));
  }
  function handleConfirm() {
    if (!isAvailable) return;
    const variantLabel = buildVariantLabel(config, selections);
    onConfirm({ selections, variantLabel, finalPrice, sku: currentRecord.sku });
    handleClose();
  }
  function isOptionExcluded(groupName, value) {
    const testSelections = { ...selections, [groupName]: value };
    const record = findVariantRecord(variantRecords, testSelections);
    return !record || !record.active;
  }
  if (!config) return null;
  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      onClick={handleBackdropClick}
      className="modal-dialog w-full max-w-sm p-0 bg-transparent"
    >
      <div className="bg-(--surface)/95 backdrop-blur-2xl border border-(--line-strong) rounded-2xl w-full shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-(--line)">
          <h2 className="text-base font-semibold truncate pr-4 text-white">
            Customize
          </h2>
          <button
            onClick={handleClose}
            className="w-8 h-8 shrink-0 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
            aria-label="close"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>
        <div className="p-6">
          {loading ? (
            <div className="py-8 flex flex-col items-center justify-center">
              <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-sm font-medium text-(--ink-muted)">Loading options...</p>
            </div>
          ) : (
            <>
              {config.groups.map((group) => (
                <div key={group.name} className="mb-6 last:mb-0">
                  <p className="text-sm font-semibold text-(--ink-muted) mb-3">
                    {group.label}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {group.options.map((opt) => {
                      const value = typeof opt === "string" ? opt : opt.label;
                      const isSelected = selections[group.name] === value;
                      const excluded = isOptionExcluded(group.name, value);
                      return (
                        <button
                          key={value}
                          disabled={excluded}
                          onClick={() => handleSelect(group.name, value)}
                          className={`relative px-4 py-2 text-sm font-medium rounded-xl transition-all duration-200 border ${
                            excluded
                              ? "border-transparent bg-white/5 text-white/30 cursor-not-allowed"
                              : isSelected
                              ? "border-indigo-500 bg-indigo-500/10 text-indigo-200 shadow-[0_0_15px_rgba(79,70,229,0.2)]"
                              : "border-(--line-strong) hover:border-indigo-500/50 hover:bg-white/5 text-white"
                          }`}
                        >
                          {isSelected && <Check className="absolute top-1 right-1 w-3 h-3 text-indigo-400" />}
                          {value}
                          {typeof opt !== "string" && opt.priceDelta > 0 && (
                            <span className="block text-xs mt-0.5 opacity-60">+${opt.priceDelta.toFixed(2)}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
        {!loading && (
          <div className="bg-black/40 p-5 border-t border-(--line) backdrop-blur-md">
            <div className="flex items-center justify-between mb-5">
              <span className="text-2xl font-bold text-white">
                ${finalPrice.toFixed(2)}
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-md ${
                  isAvailable ? "bg-indigo-500/20 text-indigo-300" : "bg-red-500/20 text-red-400"
                }`}
              >
                {isAvailable ? `${stockCount} in stock` : "Out of stock"}
              </span>
            </div>
            <button
              onClick={handleConfirm}
              disabled={!isAvailable}
              className="flex items-center justify-center gap-2 w-full bg-white text-black font-bold px-4 py-3.5 rounded-xl hover:bg-indigo-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Cart
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}