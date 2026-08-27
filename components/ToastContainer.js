"use client";
import { useToast } from "@/context/ToastContext";
export default function ToastContainer() {
  const { toasts } = useToast();
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 items-end">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="font-mono-custom text-sm bg-(--surface-2) border border-(--trace) text-(--ink) px-4 py-3 rounded-lg shadow-[0_8px_24px_-8px_rgba(0,0,0,0.4)] animate-toast-in flex items-center gap-2"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-(--trace)" />
          {toast.message}
        </div>
      ))}
    </div>
  );
}