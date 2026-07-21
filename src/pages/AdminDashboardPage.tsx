import { useEffect, useState } from 'react';
import { useRouter } from '../lib/router';
import { useAuth } from '../lib/auth';
import AdminProducts from './admin/AdminProducts';
import AdminOrders from './admin/AdminOrders';
import AdminChat from './admin/AdminChat';
import AdminSocial from './admin/AdminSocial';

type Tab = 'products' | 'orders' | 'chat' | 'social';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'products', label: 'المنتجات', icon: '🧥' },
  { id: 'orders', label: 'الطلبات', icon: '📦' },
  { id: 'chat', label: 'محادثات العملاء', icon: '💬' },
  { id: 'social', label: 'التواصل الاجتماعي', icon: '🔗' },
];

export default function AdminDashboardPage() {
  const { navigate } = useRouter();
  const { admin, loading, signOut } = useAuth();
  const [tab, setTab] = useState<Tab>('products');

  useEffect(() => {
    if (!loading && !admin) navigate('/admin');
  }, [loading, admin, navigate]);

  if (loading || !admin) {
    return <div className="pt-28 text-center text-beige-600">جاري التحميل...</div>;
  }

  return (
    <div className="pt-28 px-4 pb-16 max-w-6xl mx-auto animate-fade-in-up">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-display font-black text-2xl text-beige-900">أهلاً، {admin.name} 👋</h1>
          <p className="text-beige-600 text-sm">لوحة إدارة اسكربك</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 rounded-full glass text-beige-700 text-sm font-bold hover:bg-white/70 transition-colors"
          >
            🏠 معاينة المتجر
          </button>
          <button
            onClick={async () => { await signOut(); navigate('/'); }}
            className="px-4 py-2 rounded-full bg-white/60 text-red-600 text-sm font-bold hover:bg-red-50 transition-colors"
          >
            تسجيل الخروج
          </button>
        </div>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold transition-all ${
              tab === t.id
                ? 'bg-gradient-to-r from-blush-400 to-lavender-400 text-white shadow-glow'
                : 'glass text-beige-700 hover:bg-white/70'
            }`}
          >
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {tab === 'products' && <AdminProducts />}
      {tab === 'orders' && <AdminOrders />}
      {tab === 'chat' && <AdminChat />}
      {tab === 'social' && <AdminSocial />}
    </div>
  );
}
