import { useEffect } from 'react';
import { useRouter } from '../lib/router';
import { useAuth } from '../lib/auth';

export default function AccountPage() {
  const { navigate } = useRouter();
  const { customer, loading, signOut } = useAuth();

  useEffect(() => {
    if (!loading && !customer) navigate('/login');
  }, [loading, customer, navigate]);

  if (loading || !customer) {
    return <div className="pt-28 text-center text-beige-600">جاري التحميل...</div>;
  }

  return (
    <div className="pt-28 px-4 pb-16 max-w-md mx-auto animate-fade-in-up">
      <div className="glass-card rounded-3xl p-8 text-center">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blush-400 to-lavender-400 flex items-center justify-center shadow-glow mx-auto mb-4">
          <span className="text-white font-display font-black text-3xl">{customer.name.charAt(0)}</span>
        </div>
        <h1 className="font-display font-black text-2xl text-beige-900 mb-1">{customer.name}</h1>
        <p className="text-beige-600 mb-6">{customer.phone}</p>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <button onClick={() => navigate('/track')} className="glass rounded-2xl py-3 font-semibold text-beige-700 hover:bg-white/70 transition-colors">
            طلباتي
          </button>
          <button onClick={() => navigate('/favorites')} className="glass rounded-2xl py-3 font-semibold text-beige-700 hover:bg-white/70 transition-colors">
            المفضلة
          </button>
        </div>

        <button
          onClick={async () => { await signOut(); navigate('/'); }}
          className="w-full py-3 rounded-full bg-white/60 text-red-600 font-bold hover:bg-red-50 transition-colors"
        >
          تسجيل الخروج
        </button>
      </div>
    </div>
  );
}
