"use client";
import { useState } from "react";
import { signOut } from "next-auth/react";
export default function LogoutButton({ className, variant = "default" }) {
  const [showConfirm, setShowConfirm] = useState(false);
  function handleLogout() {
    signOut({ callbackUrl: '/' });
  }
  const triggerBtn = variant === "text" ? (
    <button onClick={() => setShowConfirm(true)} className={className}>
      logout
    </button>
  ) : (
    <button 
      onClick={() => setShowConfirm(true)} 
      className={`px-4 py-2 border border-red-500/20 text-red-400 rounded-md hover:bg-red-500/10 transition-colors lowercase ${className || ""}`}
    >
      logout
    </button>
  );
  return (
    <>
      {triggerBtn}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass-card w-full max-w-sm p-6 flex flex-col items-center text-center animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-semibold mb-2 lowercase">log out?</h3>
            <p className="text-sm text-(--ink-muted) mb-6 lowercase">are you sure you want to log out of your account?</p>
            <div className="flex gap-3 w-full">
              <button 
                onClick={() => setShowConfirm(false)}
                className="flex-1 px-4 py-2 bg-(--surface-2) border border-(--line) text-(--ink) rounded hover:bg-(--line) transition-colors font-mono-custom tracking-widest text-xs uppercase"
              >
                cancel
              </button>
              <button 
                onClick={handleLogout}
                className="flex-1 px-4 py-2 bg-red-500/20 border border-red-500/30 text-red-400 rounded hover:bg-red-500/30 transition-colors font-mono-custom tracking-widest text-xs uppercase"
              >
                confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
