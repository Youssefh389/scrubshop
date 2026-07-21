import { useState } from "react";
import type { Order, OrderItem } from "../lib/types";
import { addReview } from "../lib/api";

function ratedKey(orderId: string) {
  return `scrubshop_rated_${orderId}`;
}

export default function OrderRatingCard({
  order,
  items,
}: {
  order: Order;
  items: OrderItem[];
}) {
  const alreadyRated =
    typeof window !== "undefined" &&
    localStorage.getItem(ratedKey(order.id)) === "1";
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(alreadyRated);
  const [saving, setSaving] = useState(false);

  if (submitted) {
    return (
      <div className="glass-card rounded-3xl p-6 mb-8 text-center animate-scale-in">
        <div className="text-3xl mb-2">💖</div>
        <p className="font-bold text-beige-900">
          شكرًا لتقييمك! سعداء إننا قدرنا نخدمك.
        </p>
      </div>
    );
  }

  const submit = async () => {
    const rated = Object.entries(ratings).filter(([, v]) => v > 0);
    if (rated.length === 0) return;
    setSaving(true);
    try {
      await Promise.all(
        rated.map(([productId, rating]) =>
          addReview({
            product_id: productId,
            author_name: order.customer_name,
            rating,
            comment_ar: comment.trim(),
          }),
        ),
      );
      localStorage.setItem(ratedKey(order.id), "1");
      setSubmitted(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="glass-card rounded-3xl p-6 mb-8 animate-scale-in">
      <h3 className="font-display font-bold text-xl text-beige-900 mb-1 text-center">
        قيّم تجربتك معنا
      </h3>
      <p className="text-sm text-beige-600 text-center mb-5">
        إلى أي مدى كنت سعيد بمنتجاتك؟
      </p>

      <div className="space-y-3 mb-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3"
          >
            <span className="text-sm text-beige-800">
              {item.product_name_ar}
            </span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() =>
                    setRatings((r) => ({ ...r, [item.product_id]: star }))
                  }
                  className="text-2xl leading-none transition-transform hover:scale-110"
                  aria-label={`${star} نجوم`}
                >
                  {star <= (ratings[item.product_id] || 0) ? "⭐" : "☆"}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="اكتب رأيك (اختياري)"
        rows={2}
        className="w-full px-4 py-3 rounded-2xl bg-white/60 border border-white/60 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-blush-300"
      />

      <button
        onClick={submit}
        disabled={saving || Object.keys(ratings).length === 0}
        className="w-full py-3 rounded-full bg-gradient-to-r from-blush-400 to-lavender-400 text-white font-bold shadow-glow hover:scale-[1.02] active:scale-95 transition-transform disabled:opacity-50"
      >
        {saving ? "جاري الإرسال..." : "إرسال التقييم"}
      </button>
    </div>
  );
}
