import { useEffect, useState } from 'react';
import type { SocialLink } from '../../lib/types';
import { adminFetchSocialLinks, updateSocialLink, createSocialLink, deleteSocialLink } from '../../lib/adminApi';

export default function AdminSocial() {
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [newPlatform, setNewPlatform] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [newUrl, setNewUrl] = useState('');

  const load = async () => {
    setLoading(true);
    setLinks(await adminFetchSocialLinks());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const addLink = async () => {
    if (!newPlatform.trim() || !newLabel.trim() || !newUrl.trim()) return;
    await createSocialLink({ platform: newPlatform.trim(), label_ar: newLabel.trim(), url: newUrl.trim() });
    setNewPlatform(''); setNewLabel(''); setNewUrl('');
    load();
  };

  return (
    <div>
      <h2 className="font-display font-bold text-xl text-beige-900 mb-4">روابط التواصل الاجتماعي</h2>

      {loading ? (
        <p className="text-beige-600 text-center py-10">جاري التحميل...</p>
      ) : (
        <div className="space-y-3 mb-4">
          {links.map(l => <LinkRow key={l.id} link={l} onChanged={load} />)}
        </div>
      )}

      <div className="glass-card rounded-2xl p-4 grid sm:grid-cols-4 gap-2">
        <input value={newPlatform} onChange={e => setNewPlatform(e.target.value)} placeholder="المنصة (instagram..)" className="px-3 py-2 rounded-xl bg-white/60 border border-white/60 text-sm" dir="ltr" />
        <input value={newLabel} onChange={e => setNewLabel(e.target.value)} placeholder="الاسم الظاهر" className="px-3 py-2 rounded-xl bg-white/60 border border-white/60 text-sm" />
        <input value={newUrl} onChange={e => setNewUrl(e.target.value)} placeholder="الرابط" className="px-3 py-2 rounded-xl bg-white/60 border border-white/60 text-sm" dir="ltr" />
        <button onClick={addLink} className="py-2 rounded-xl bg-gradient-to-r from-blush-400 to-lavender-400 text-white text-sm font-bold">
          + إضافة
        </button>
      </div>
    </div>
  );
}

function LinkRow({ link, onChanged }: { link: SocialLink; onChanged: () => void }) {
  const [url, setUrl] = useState(link.url);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try { await updateSocialLink(link.id, url); onChanged(); } finally { setSaving(false); }
  };

  const remove = async () => {
    if (!confirm(`حذف رابط ${link.label_ar}؟`)) return;
    await deleteSocialLink(link.id);
    onChanged();
  };

  return (
    <div className="glass-card rounded-2xl p-4 flex items-center gap-3">
      <span className="font-bold text-beige-900 w-28 shrink-0">{link.label_ar}</span>
      <input value={url} onChange={e => setUrl(e.target.value)} className="flex-1 px-3 py-2 rounded-xl bg-white/60 border border-white/60 text-sm" dir="ltr" />
      <button onClick={save} disabled={saving} className="px-3 py-2 rounded-xl bg-lavender-400 text-white text-xs font-bold shrink-0">
        {saving ? '...' : 'حفظ'}
      </button>
      <button onClick={remove} className="px-3 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-bold shrink-0">
        حذف
      </button>
    </div>
  );
}
