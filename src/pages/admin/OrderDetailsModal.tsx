import { useEffect, useState } from 'react';
import type { Order, OrderItem } from '../../lib/types';
import { adminFetchOrderItems, updateOrderStatus, updateOrderDetails, deleteOrder } from '../../lib/adminApi';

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

export default function OrderDetailsModal({
  order, onClose, onChanged,
}: {
  order: Order;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tracking, setTracking] = useState(order.tracking_number || '');
  const [notes, setNotes] = useState(order.notes_ar || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminFetchOrderItems(order.id).then(setItems).finally(() => setLoading(false));
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [order.id]);

  const changeStatus = async (status: Order['status']) => {
    await updateOrderStatus(order.id, status);
    onChanged();
  };

  const saveDetails = async () => {
    setSaving(true);
    try {
      await updateOrderDetails(order.id, { tracking_number: tracking || null, notes_ar: notes || null });
      onChanged();
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!confirm(`متأكد إنك عايز تحذف الطلب ${order.order_number} نهائيًا؟`)) return;
    await deleteOrder(order.id);
    onChanged();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto glass-card rounded-3xl p-6 shadow-premium animate-scale-in"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 left-4 w-8 h-8 rounded-full bg-white/60 hover:bg-white/90 flex items-center justify-center text-beige-600 font-bold transition-colors"
        >
          ✕
        </button>

        <div className="text-center mb-5">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blush-400 to-lavender-400 flex items-center justify-center text-2xl shadow-glow mx-auto mb-3 animate-breathe">
            📦
          </div>
          <h3 className="font-display font-black text-xl text-beige-900">{order.order_number}</h3>
          <span className={`inline-block mt-2 px-4 py-1.5 rounded-full text-xs font-bold ${STATUS_COLORS[order.status]}`}>
            {STATUS_LABELS[order.status]}
          </span>
        </div>

        <div className="glass rounded-2xl p-4 mb-4 space-y-2">
          <Row label="العميل" value={order.customer_name} />
          <Row label="رقم الهاتف" value={order.customer_phone} dir="ltr" />
          {order.customer_email && <Row label="البريد الإلكتروني" value={order.customer_email} dir="ltr" />}
          <Row label="المدينة" value={order.city_ar} />
          <Row label="العنوان" value={order.shipping_address_ar} />
          <Row label="التاريخ" value={new Date(order.created_at).toLocaleDateString('ar')} />
        </div>

        <div className="mb-4">
          <p className="text-sm font-bold text-beige-700 mb-2">المنتجات</p>
          {loading ? (
            <p className="text-xs text-beige-500">جاري التحميل...</p>
          ) : (
            <ul className="space-y-1.5">
              {items.map(i => (
                <li key={i.id} className="glass rounded-xl px-3 py-2 flex justify-between text-sm">
                  <span className="text-beige-800">
                    {i.product_name_ar} {i.color_name_ar ? `— ${i.color_name_ar}` : ''} {i.size_label ? `(${i.size_label})` : ''} × {i.quantity}
                  </span>
                  <span className="font-bold text-blush-600 shrink-0">{i.unit_price * i.quantity} ج.م</span>
                </li>
              ))}
            </ul>
          )}
          <div className="flex justify-between font-bold text-beige-900 mt-2 px-1">
            <span>الإجمالي</span>
            <span>{order.total_amount} ج.م</span>
          </div>
        </div>

        <div className="mb-4">
          <p className="text-sm font-bold text-beige-700 mb-2">تحديث الحالة</p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(STATUS_LABELS) as Order['status'][]).map(s => (
              <button
                key={s}
                onClick={() => changeStatus(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  order.status === s ? STATUS_COLORS[s] : 'bg-white/60 text-beige-600 hover:bg-white/90'
                }`}
              >
                {STATUS_LABELS[s]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-2 mb-4">
          <input
            value={tracking}
            onChange={e => setTracking(e.target.value)}
            placeholder="رقم التتبع"
            className="px-3 py-2 rounded-xl bg-white/60 border border-white/60 text-sm"
          />
          <input
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="ملاحظات"
            className="px-3 py-2 rounded-xl bg-white/60 border border-white/60 text-sm"
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={saveDetails}
            disabled={saving}
            className="flex-1 py-2.5 rounded-full bg-gradient-to-r from-blush-400 to-lavender-400 text-white text-sm font-bold"
          >
            {saving ? 'جاري الحفظ...' : 'حفظ التعديلات'}
          </button>
          <button onClick={remove} className="px-4 py-2.5 rounded-full bg-red-50 text-red-600 text-sm font-bold">
            حذف
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, dir }: { label: string; value: string; dir?: string }) {
  return (
    <div className="flex justify-between gap-3 text-sm">
      <span className="text-beige-500 shrink-0">{label}</span>
      <span className="text-beige-900 font-semibold text-left" dir={dir}>{value}</span>
    </div>
  );
}
