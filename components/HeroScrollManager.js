"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
export default function HeroScrollManager() {
  const hasScrolled = useRef(false);
  const [touchStartY, setTouchStartY] = useState(0);
  const [isFlashing, setIsFlashing] = useState(false);
  useEffect(() => {
    const triggerScroll = () => {
      hasScrolled.current = true;
      setIsFlashing(true);
      const target = document.getElementById("products-section");
      if (target) {
        const y = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: y, behavior: "smooth" });
      }
      setTimeout(() => {
        setIsFlashing(false);
      }, 700);
    };
    const handleWheel = (e) => {
      if (window.scrollY <= 10) {
        hasScrolled.current = false;
      }
      if (!hasScrolled.current && window.scrollY <= 10 && e.deltaY > 0) {
        e.preventDefault();
        triggerScroll();
      } else if (window.scrollY > 50) {
        hasScrolled.current = true;
      }
    };
    const handleTouchStart = (e) => {
      setTouchStartY(e.touches[0].clientY);
    };
    const handleTouchMove = (e) => {
      if (window.scrollY <= 10) {
        hasScrolled.current = false;
      }
      const touchEndY = e.touches[0].clientY;
      const isScrollingDown = touchStartY - touchEndY > 20;
      if (!hasScrolled.current && window.scrollY <= 10 && isScrollingDown) {
        triggerScroll();
      } else if (window.scrollY > 50) {
        hasScrolled.current = true;
      }
    };
    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, [touchStartY]);
  const [showBackToTop, setShowBackToTop] = useState(false);
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return (
    <>
      {showBackToTop && (
        <div className="fixed bottom-8 right-8 z-50 animate-in fade-in zoom-in duration-300">
          <button 
            onClick={handleBackToTop}
            title="back to top"
            className="w-12 h-12 rounded-full border border-(--line-strong) bg-(--surface-2) shadow-lg flex items-center justify-center text-(--ink) hover:border-indigo-500/50 hover:text-indigo-400 transition-all cursor-pointer group"
          >
            <ChevronDown className="w-6 h-6 opacity-80 group-hover:opacity-100 transition-transform group-hover:-translate-y-1 rotate-180" />
          </button>
        </div>
      )}
      {isFlashing && (
        <div className="fixed inset-0 z-50 pointer-events-none mix-blend-screen animate-flash">
          <div className="absolute inset-0 bg-linear-to-b from-indigo-400/60 via-white/10 to-transparent" />
        </div>
      )}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes flash {
          0% { opacity: 0; }
          10% { opacity: 1; }
          100% { opacity: 0; }
        }
        .animate-flash {
          animation: flash 0.7s ease-out forwards;
        }
      `}} />
    </>
  );
}
