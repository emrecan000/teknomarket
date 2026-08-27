"use client";
import { useState } from "react";
import { useToast } from "@/context/ToastContext";
export default function OrderReviewItem({ item }) {
  const [review, setReview] = useState(item.review);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  async function handleSubmit() {
    if (rating === 0) {
      showToast("please select a rating");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: item.productId,
        orderItemId: item.id,
        rating,
        comment
      })
    });
    if (res.ok) {
      const newReview = await res.json();
      setReview(newReview);
      showToast("review submitted");
    } else {
      const data = await res.json();
      showToast(data.message || "failed to submit review");
    }
    setLoading(false);
  }
  return (
    <div className="py-3 border-b border-(--line) last:border-0 last:pb-0">
      <div className="flex items-center gap-3">
        <img src={item.image} alt={item.title} className="w-12 h-12 object-contain bg-white/5 rounded p-1" />
        <div className="flex-1">
          <p className="font-medium text-sm">{item.title}</p>
          {item.variantLabel && <p className="text-[11px] text-ink-muted lowercase">{item.variantLabel}</p>}
        </div>
      </div>
      <div className="mt-3 ml-15">
        {review ? (
          <div className="bg-(--surface-2) p-3 rounded text-sm">
            <div className="text-amber-400 text-xs mb-1">
              {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
            </div>
            {review.comment && <p className="text-ink-muted text-xs">"{review.comment}"</p>}
          </div>
        ) : (
          <div className="bg-(--surface-2) p-3 rounded text-sm flex flex-col gap-2">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className={`text-lg ${(hoverRating || rating) >= star ? "text-amber-400" : "text-(--line-strong)"} transition-colors`}
                >
                  ★
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="leave a comment (max 50 chars)..."
                maxLength={50}
                value={comment}
                onChange={e => setComment(e.target.value)}
                className="flex-1 bg-(--bg) border border-(--line) rounded px-2 py-1 text-xs focus:outline-none focus:border-(--trace)"
              />
              <button
                onClick={handleSubmit}
                disabled={loading || rating === 0}
                className="bg-(--trace) text-(--bg) px-3 py-1 rounded text-xs font-mono-custom hover:bg-(--trace-dark) disabled:opacity-50 transition-colors lowercase"
              >
                submit
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
