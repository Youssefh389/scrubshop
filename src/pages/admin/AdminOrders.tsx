import { useEffect, useMemo, useState } from 'react';
import type { Order } from '../../lib/types';
import { adminFetchOrders } from '../../lib/adminApi';
import OrderDetailsModal from './OrderDetailsModal';
import AdminShipments from './AdminShipments';
import AdminSales from './AdminSales';
import AdminCustomers from './AdminCustomers';
import CountUp from './CountUp';

const STATUS_LABELS: Record<Order['status'], string> = {
  pending: 'قيد المراجعة',
  confirmed: 'تم القبول',
  shipped: 'تم الشحن',
  delivered: 'تم التسليم',
  cancelled: 'ملغي',
};

const STATUS_COLORS: Record<Order['status'], string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-blue-100 text-blue-700',
  shipped: 'bg-lavender-100 text-lavender-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

type View = 'list' | 'shipments' | 'sales' | 'customers';

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Order | null>(null);
  const [view, setView] = useState<View>('list');

  const load = async () => {
    setLoading(true);
    setOrders(await adminFetchOrders());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const totalSales = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + Number(o.total_amount), 0);
    const totalCustomers = new Set(orders.map(o => o.customer_phone)).size;
    return { totalOrders, totalSales, totalCustomers };
  }, [orders]);

  if (view === 'shipments') {
    return <AdminShipments orders={orders} onBack={() => setView('list')} onChanged={load} />;
  }
  if (view === 'sales') {
    return <AdminSales orders={orders} onBack={() => setView('list')} onChanged={load} />;
  }
  if (view === 'customers') {
    return <AdminCustomers orders={orders} onBack={() => setView('list')} />;
  }

  return (
    <div>
      <h2 className="font-display font-bold text-xl text-beige-900 mb-4">الطلبات ({orders.length})</h2>

      {loading ? (
        <p className="text-beige-600 text-center py-10">جاري التحميل...</p>
      ) : orders.length === 0 ? (
        <p className="text-beige-600 text-center py-10">لا توجد طلبات لسه.</p>
      ) : (
        <div className="space-y-3 mb-8">
          {orders.map(o => (
            <button
              key={o.id}
              onClick={() => setSelected(o)}
              className="w-full glass-card rounded-2xl p-4 flex items-center justify-between hover:scale-[1.01] hover:shadow-glow transition-all text-right"
            >
              <div>
                <p className="font-bold text-beige-900">{o.order_number} — {o.customer_name}</p>
                <p className="text-sm text-beige-600">{o.customer_phone} · {o.city_ar} · {o.total_amount} ج.م</p>
              </div>
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${STATUS_COLORS[o.status]}`}>
                {STATUS_LABELS[o.status]}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Impressive summary cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <button
          onClick={() => setView('customers')}
          className="glass-card rounded-3xl p-6 text-center relative overflow-hidden group hover:scale-105 hover:shadow-glow transition-all duration-500"
        >
          <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-lavender-200/40 blur-2xl group-hover:scale-125 transition-transform duration-700" />
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-lavender-400 to-lavender-600 flex items-center justify-center text-2xl shadow-glow mx-auto mb-3 animate-breathe">
              👥
            </div>
            <p className="font-display font-black text-3xl text-beige-900">
              <CountUp value={stats.totalCustomers} />
            </p>
            <p className="text-sm text-beige-600 font-semibold mt-1">إجمالي عدد العملاء</p>
          </div>
        </button>

        <button
          onClick={() => setView('shipments')}
          className="glass-card rounded-3xl p-6 text-center relative overflow-hidden group hover:scale-105 hover:shadow-glow transition-all duration-500"
        >
          <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-blush-200/40 blur-2xl group-hover:scale-125 transition-transform duration-700" />
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blush-400 to-blush-600 flex items-center justify-center text-2xl shadow-glow mx-auto mb-3 animate-breathe">
              📦
            </div>
            <p className="font-display font-black text-3xl text-beige-900">
              <CountUp value={stats.totalOrders} />
            </p>
            <p className="text-sm text-beige-600 font-semibold mt-1">إجمالي الطلبات (الشحنات)</p>
          </div>
        </button>

        <button
          onClick={() => setView('sales')}
          className="glass-card rounded-3xl p-6 text-center relative overflow-hidden group hover:scale-105 hover:shadow-glow transition-all duration-500"
        >
          <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-gold-200/40 blur-2xl group-hover:scale-125 transition-transform duration-700" />
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-2xl shadow-glow-gold mx-auto mb-3 animate-breathe">
              💰
            </div>
            <p className="font-display font-black text-3xl text-beige-900">
              <CountUp value={stats.totalSales} suffix=" ج.م" />
            </p>
            <p className="text-sm text-beige-600 font-semibold mt-1">إجمالي المبيعات</p>
          </div>
        </button>
      </div>

      {selected && (
        <OrderDetailsModal
          order={selected}
          onClose={() => setSelected(null)}
          onChanged={() => { load(); setSelected(null); }}
        />
      )}
    </div>
  );
}
