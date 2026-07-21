import { useEffect, useState } from 'react';
import { useRouter } from '../lib/router';
import { useAuth } from '../lib/auth';

export default function AdminLoginPage() {
  const { navigate } = useRouter();
  const { admin, signInAdmin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (admin) navigate('/admin/dashboard');
  }, [admin, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await signInAdmin(email.trim(), password);
    setLoading(false);
    if (error) { setError(error); return; }
    navigate('/admin/dashboard');
  };

  return (
    <div className="pt-28 px-4 pb-16 max-w-sm mx-auto animate-fade-in-up">
      <div className="glass-card rounded-3xl p-8">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-beige-700 to-beige-900 flex items-center justify-center shadow-glow mx-auto mb-4">
          <LockIcon className="w-6 h-6 text-white" />
        </div>
        <h1 className="font-display font-black text-xl text-beige-900 mb-1 text-center">دخول الإدارة</h1>
        <p className="text-beige-500 text-xs text-center mb-6">هذه الصفحة مخصصة لفريق إدارة المتجر فقط</p>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-beige-700 mb-1.5">البريد الإلكتروني</label>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-white/60 border border-white/60 focus:outline-none focus:ring-2 focus:ring-beige-400 text-beige-900"
              dir="ltr"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-beige-700 mb-1.5">كلمة السر</label>
            <input
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-white/60 border border-white/60 focus:outline-none focus:ring-2 focus:ring-beige-400 text-beige-900"
              dir="ltr"
            />
          </div>

          {error && (
            <div className="px-4 py-3 rounded-2xl bg-red-50 text-red-600 text-sm font-semibold">{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-gradient-to-r from-beige-700 to-beige-900 text-white font-bold shadow-glow hover:scale-[1.02] active:scale-95 transition-transform disabled:opacity-60"
          >
            {loading ? 'جاري التحقق...' : 'دخول'}
          </button>
        </form>
      </div>
    </div>
  );
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}
