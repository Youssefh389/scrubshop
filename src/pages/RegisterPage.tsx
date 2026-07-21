import { useState } from 'react';
import { useRouter } from '../lib/router';
import { useAuth } from '../lib/auth';

export default function RegisterPage() {
  const { navigate } = useRouter();
  const { signUpCustomer } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError('كلمة السر لازم تكون ٦ خانات على الأقل.');
      return;
    }

    setLoading(true);
    const { error } = await signUpCustomer(name.trim(), phone.trim(), password);
    setLoading(false);
    if (error) { setError(error); return; }
    navigate('/account');
  };

  return (
    <div className="pt-28 px-4 pb-16 max-w-md mx-auto animate-fade-in-up">
      <div className="glass-card rounded-3xl p-8">
        <h1 className="font-display font-black text-2xl text-beige-900 mb-1 text-center">إنشاء حساب</h1>
        <p className="text-beige-600 text-sm text-center mb-6">انضم لعائلة اسكربك في ثوانٍ</p>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-beige-700 mb-1.5">الاسم</label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="اسمك بالكامل"
              className="w-full px-4 py-3 rounded-2xl bg-white/60 border border-white/60 focus:outline-none focus:ring-2 focus:ring-blush-300 text-beige-900"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-beige-700 mb-1.5">رقم الهاتف</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="01xxxxxxxxx"
              className="w-full px-4 py-3 rounded-2xl bg-white/60 border border-white/60 focus:outline-none focus:ring-2 focus:ring-blush-300 text-beige-900"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-beige-700 mb-1.5">كلمة السر</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="٦ خانات على الأقل"
              className="w-full px-4 py-3 rounded-2xl bg-white/60 border border-white/60 focus:outline-none focus:ring-2 focus:ring-blush-300 text-beige-900"
            />
          </div>

          {error && (
            <div className="px-4 py-3 rounded-2xl bg-red-50 text-red-600 text-sm font-semibold">{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-gradient-to-r from-blush-400 to-lavender-400 text-white font-bold shadow-glow hover:scale-[1.02] active:scale-95 transition-transform disabled:opacity-60"
          >
            {loading ? 'جاري الإنشاء...' : 'إنشاء الحساب'}
          </button>
        </form>

        <p className="text-center text-sm text-beige-600 mt-6">
          عندك حساب بالفعل؟{' '}
          <button onClick={() => navigate('/login')} className="font-bold text-blush-700 hover:underline">
            سجّل دخولك
          </button>
        </p>
      </div>
    </div>
  );
}
