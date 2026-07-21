import { useEffect, useRef, useState } from 'react';
import type { Product } from '../../lib/types';
import {
  adminFetchProducts, createProduct, updateProduct, deleteProduct, uploadProductImage,
} from '../../lib/adminApi';

function slugify(name: string) {
  return name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || `product-${Date.now()}`;
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewForm, setShowNewForm] = useState(false);

  const load = async () => {
    setLoading(true);
    setProducts(await adminFetchProducts());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-bold text-xl text-beige-900">المنتجات ({products.length})</h2>
        <button
          onClick={() => setShowNewForm(v => !v)}
          className="px-4 py-2 rounded-full bg-gradient-to-r from-blush-400 to-lavender-400 text-white text-sm font-bold hover:scale-105 transition-transform"
        >
          {showNewForm ? 'إلغاء' : '+ إضافة منتج جديد'}
        </button>
      </div>

      {showNewForm && (
        <NewProductForm onCreated={() => { setShowNewForm(false); load(); }} />
      )}

      {loading ? (
        <p className="text-beige-600 text-center py-10">جاري التحميل...</p>
      ) : (
        <div className="space-y-3">
          {products.map(p => (
            <ProductRow key={p.id} product={p} onChanged={load} />
          ))}
        </div>
      )}
    </div>
  );
}

function ImageSlot({ url, label, onUpload }: { url: string | null; label: string; onUpload: (file: File) => void }) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handle = async (file: File) => {
    setUploading(true);
    try { await onUpload(file); } finally { setUploading(false); }
  };

  return (
    <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-beige-100 shrink-0">
      {url ? (
        <img src={url} alt={label} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-beige-400 text-xs">{label}</div>
      )}
      <button
        onClick={() => fileRef.current?.click()}
        disabled={uploading}
        className="absolute inset-0 bg-black/50 text-white text-[10px] font-bold flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
      >
        {uploading ? '...' : url ? 'تغيير' : 'رفع صورة'}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={e => e.target.files?.[0] && handle(e.target.files[0])}
      />
    </div>
  );
}

function ProductRow({ product, onChanged }: { product: Product; onChanged: () => void }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(product.name_ar);
  const [description, setDescription] = useState(product.description_ar || '');
  const [price, setPrice] = useState(String(product.price));
  const [comparePrice, setComparePrice] = useState(product.compare_at_price ? String(product.compare_at_price) : '');
  const [inStock, setInStock] = useState(product.in_stock);
  const [gallery, setGallery] = useState<string[]>(
    product.gallery_urls && product.gallery_urls.length ? product.gallery_urls.slice(0, 3) : [product.image_url]
  );
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await updateProduct(product.id, {
        name_ar: name,
        description_ar: description,
        price: parseFloat(price) || 0,
        compare_at_price: comparePrice ? parseFloat(comparePrice) : null,
        in_stock: inStock,
        image_url: gallery[0],
        gallery_urls: gallery,
      });
      setEditing(false);
      onChanged();
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!confirm(`متأكد إنك عايز تحذف "${product.name_ar}"؟ الإجراء ده مش هينفع يتراجع فيه.`)) return;
    await deleteProduct(product.id);
    onChanged();
  };

  const setSlot = async (index: number, file: File) => {
    const url = await uploadProductImage(file);
    setGallery(g => {
      const next = [...g];
      next[index] = url;
      return next;
    });
  };

  return (
    <div className="glass-card rounded-2xl p-4">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-beige-100">
          <img src={product.image_url} alt={product.name_ar} className="w-full h-full object-cover" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-bold text-beige-900 truncate">{product.name_ar}</p>
          <p className="text-sm text-beige-600">
            {product.price} ج.م {product.compare_at_price ? <span className="line-through text-beige-400">{product.compare_at_price}</span> : null}
          </p>
        </div>

        <label className="flex items-center gap-1.5 text-xs font-semibold text-beige-700 shrink-0">
          <input
            type="checkbox"
            checked={editing ? inStock : product.in_stock}
            onChange={e => {
              setInStock(e.target.checked);
              if (!editing) updateProduct(product.id, { in_stock: e.target.checked }).then(onChanged);
            }}
          />
          متوفر
        </label>

        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => setEditing(v => !v)}
            className="px-3 py-2 rounded-xl bg-white/60 text-beige-700 text-xs font-bold"
          >
            {editing ? 'إغلاق' : 'تعديل'}
          </button>
          <button onClick={remove} className="px-3 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-bold">
            حذف
          </button>
        </div>
      </div>

      {editing && (
        <div className="mt-4 pt-4 border-t border-white/50 space-y-3">
          <div className="grid grid-cols-3 gap-2 max-w-xs">
            {[0, 1, 2].map(i => (
              <ImageSlot
                key={i}
                url={gallery[i] || null}
                label={`صورة ${i + 1}`}
                onUpload={file => setSlot(i, file)}
              />
            ))}
          </div>

          <div className="grid sm:grid-cols-3 gap-2">
            <input value={name} onChange={e => setName(e.target.value)} placeholder="اسم المنتج" className="px-3 py-2 rounded-xl bg-white/60 border border-white/60 text-sm sm:col-span-1" />
            <input value={price} onChange={e => setPrice(e.target.value)} type="number" placeholder="السعر" className="px-3 py-2 rounded-xl bg-white/60 border border-white/60 text-sm" />
            <input value={comparePrice} onChange={e => setComparePrice(e.target.value)} type="number" placeholder="السعر قبل الخصم" className="px-3 py-2 rounded-xl bg-white/60 border border-white/60 text-sm" />
          </div>

          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="وصف المنتج"
            rows={3}
            className="w-full px-3 py-2 rounded-xl bg-white/60 border border-white/60 text-sm"
          />

          <button onClick={save} disabled={saving} className="px-5 py-2 rounded-xl bg-gradient-to-r from-blush-400 to-lavender-400 text-white text-sm font-bold">
            {saving ? 'جاري الحفظ...' : 'حفظ كل التعديلات'}
          </button>
        </div>
      )}
    </div>
  );
}

function NewProductForm({ onCreated }: { onCreated: () => void }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!name.trim() || !price || !file) { setError('لازم تدخّل الاسم والسعر وترفع صورة.'); return; }
    setSaving(true);
    setError(null);
    try {
      const url = await uploadProductImage(file);
      await createProduct({
        name_ar: name.trim(),
        slug: slugify(name),
        price: parseFloat(price),
        image_url: url,
        description_ar: description.trim(),
      });
      setName(''); setPrice(''); setDescription(''); setFile(null);
      onCreated();
    } catch {
      setError('حصل خطأ أثناء إضافة المنتج.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-4 mb-4 space-y-2">
      <div className="grid sm:grid-cols-4 gap-2 items-center">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="اسم المنتج" className="px-3 py-2 rounded-xl bg-white/60 border border-white/60 text-sm sm:col-span-2" />
        <input value={price} onChange={e => setPrice(e.target.value)} type="number" placeholder="السعر" className="px-3 py-2 rounded-xl bg-white/60 border border-white/60 text-sm" />
        <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} className="text-xs" />
      </div>
      <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="وصف المنتج (اختياري)" rows={2} className="w-full px-3 py-2 rounded-xl bg-white/60 border border-white/60 text-sm" />
      <button onClick={submit} disabled={saving} className="w-full py-2 rounded-xl bg-gradient-to-r from-blush-400 to-lavender-400 text-white text-sm font-bold">
        {saving ? 'جاري الإضافة...' : 'إضافة المنتج'}
      </button>
      {error && <p className="text-red-600 text-xs font-semibold">{error}</p>}
    </div>
  );
}
