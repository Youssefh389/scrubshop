import { useMemo } from 'react';
import type { Order } from '../../lib/types';

export default function AdminCustomers({ orders, onBack }: { orders: Order[]; onBack: () => void }) {
  const customers = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; orderCount: number; totalSpent: number }>();
    for (const o of orders) {
      const existing = map.get(o.customer_phone);
      if (existing) {
        existing.orderCount += 1;
        if (o.status !== 'cancelled') existing.totalSpent += Number(o.total_amount);
      } else {
        map.set(o.customer_phone, {
          name: o.customer_name,
          phone: o.customer_phone,
          orderCount: 1,
          totalSpent: o.status !== 'cancelled' ? Number(o.total_amount) : 0,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders]);

  return (
    <div>
      <button onClick={onBack} className="text-sm font-bold text-beige-600 hover:text-beige-900 mb-4 transition-colors">
        ← رجوع
      </button>
      <h2 className="font-display font-bold text-xl text-beige-900 mb-4">العملاء ({customers.length})</h2>

      {customers.length === 0 ? (
        <p className="text-beige-500 text-center py-10">لا يوجد عملاء بعد.</p>
      ) : (
        <div className="space-y-3">
          {customers.map((c, i) => (
            <div
              key={c.phone}
              className="glass-card rounded-2xl p-4 flex items-center gap-4 animate-fade-in-up"
              style={{ animationDelay: `${i * 40}ms`, opacity: 0 }}
            >
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blush-400 to-lavender-400 flex items-center justify-center text-white font-black shrink-0">
                {c.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-beige-900 truncate">{c.name}</p>
                <p className="text-sm text-beige-500" dir="ltr">{c.phone}</p>
              </div>
              <div className="text-left shrink-0">
                <p className="font-bold text-blush-600">{c.totalSpent} ج.م</p>
                <p className="text-xs text-beige-500">{c.orderCount} طلب</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
