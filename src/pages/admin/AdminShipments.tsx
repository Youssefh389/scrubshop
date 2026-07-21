import { useMemo, useState } from 'react';
import type { Order } from '../../lib/types';
import OrderDetailsModal from './OrderDetailsModal';

const TABS: { status: Order['status']; label: string; icon: string }[] = [
  { status: 'delivered', label: 'تم التسليم', icon: '✅' },
  { status: 'pending', label: 'قادمة قريبًا', icon: '⏳' },
  { status: 'confirmed', label: 'جاهزة للشحن', icon: '📦' },
  { status: 'shipped', label: 'تم شحنها', icon: '🚚' },
];

const STATUS_COLORS: Record<Order['status'], string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-blue-100 text-blue-700',
  shipped: 'bg-lavender-100 text-lavender-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function AdminShipments({ orders, onBack, onChanged }: {
  orders: Order[]; onBack: () => void; onChanged: () => void;
}) {
  const [tab, setTab] = useState<Order['status']>('pending');
  const [selected, setSelected] = useState<Order | null>(null);

  const filtered = useMemo(() => orders.filter(o => o.status === tab), [orders, tab]);

  return (
    <div>
      <button onClick={onBack} className="text-sm font-bold text-beige-600 hover:text-beige-900 mb-4 transition-colors">
        ← رجوع
      </button>
      <h2 className="font-display font-bold text-xl text-beige-900 mb-4">الشحنات</h2>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {TABS.map(t => (
          <button
            key={t.status}
            onClick={() => setTab(t.status)}
            className={`shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold transition-all ${
              tab === t.status
                ? 'bg-gradient-to-r from-blush-400 to-lavender-400 text-white shadow-glow'
                : 'glass text-beige-700 hover:bg-white/70'
            }`}
          >
            <span>{t.icon}</span> {t.label}
            <span className="opacity-70">({orders.filter(o => o.status === t.status).length})</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-beige-500 text-center py-10">لا توجد شحنات في هذه الفئة.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((o, i) => (
            <button
              key={o.id}
              onClick={() => setSelected(o)}
              className="w-full glass-card rounded-2xl p-4 flex items-center justify-between hover:scale-[1.01] hover:shadow-glow transition-all text-right animate-fade-in-up"
              style={{ animationDelay: `${i * 40}ms`, opacity: 0 }}
            >
              <div>
                <p className="font-bold text-beige-900">{o.order_number} — {o.customer_name}</p>
                <p className="text-sm text-beige-600" dir="ltr">{o.customer_phone}</p>
              </div>
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${STATUS_COLORS[o.status]}`}>
                {o.total_amount} ج.م
              </span>
            </button>
          ))}
        </div>
      )}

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
