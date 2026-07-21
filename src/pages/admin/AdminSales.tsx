import { useMemo, useState } from 'react';
import type { Order } from '../../lib/types';
import OrderDetailsModal from './OrderDetailsModal';
import CountUp from './CountUp';

const STATUS_COLORS: Record<Order['status'], string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-blue-100 text-blue-700',
  shipped: 'bg-lavender-100 text-lavender-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function AdminSales({ orders, onBack, onChanged }: {
  orders: Order[]; onBack: () => void; onChanged: () => void;
}) {
  const [selected, setSelected] = useState<Order | null>(null);

  const sorted = useMemo(
    () => [...orders].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at)),
    [orders]
  );
  const totalSales = useMemo(
    () => orders.filter(o => o.status !== 'cancelled').reduce((sum, o) => sum + Number(o.total_amount), 0),
    [orders]
  );

  return (
    <div>
      <button onClick={onBack} className="text-sm font-bold text-beige-600 hover:text-beige-900 mb-4 transition-colors">
        ← رجوع
      </button>

      <div className="glass-card rounded-3xl p-6 mb-6 text-center bg-gradient-to-br from-blush-50/60 to-lavender-50/60">
        <p className="text-sm text-beige-600 mb-1">إجمالي المبيعات</p>
        <p className="font-display font-black text-4xl premium-gradient-text">
          <CountUp value={totalSales} suffix=" ج.م" />
        </p>
      </div>

      <h2 className="font-display font-bold text-xl text-beige-900 mb-4">كل عمليات البيع ({sorted.length})</h2>

      <div className="space-y-3">
        {sorted.map((o, i) => (
          <button
            key={o.id}
            onClick={() => setSelected(o)}
            className="w-full glass-card rounded-2xl p-4 flex items-center justify-between hover:scale-[1.01] hover:shadow-glow transition-all text-right animate-fade-in-up"
            style={{ animationDelay: `${i * 40}ms`, opacity: 0 }}
          >
            <div>
              <p className="font-bold text-beige-900">{o.order_number} — {o.customer_name}</p>
              <p className="text-xs text-beige-500">{new Date(o.created_at).toLocaleDateString('ar')}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${STATUS_COLORS[o.status]}`}>
                {o.total_amount} ج.م
              </span>
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <OrderDetailsModal
          order={selected}
          onClose={() => setSelected(null)}
          onChanged={() => { onChanged(); setSelected(null); }}
        />
      )}
    </div>
  );
}
