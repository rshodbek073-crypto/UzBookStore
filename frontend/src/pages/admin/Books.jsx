import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search, ImagePlus, Check } from 'lucide-react';
import { api, imageUrl } from '../../services/api';
import { formatUZS } from '../../lib/format';
import { ErrorBox, Modal, Spinner } from '../../components/ui';
import { useToast } from '../../context/ToastContext';

const EMPTY = { title: '', author: '', description: '', price: '', discount_percent: 0, stock: 10, category_id: '', rating: 4.5, is_featured: false, cover_url: null, cover_color: '#B66B45' };

function StockCell({ book, onSaved }) {
  const toast = useToast();
  const [v, setV] = useState(String(book.stock));
  useEffect(() => setV(String(book.stock)), [book.stock]);
  const dirty = Number(v) !== book.stock && v !== '' && Number(v) >= 0;
  const save = async () => {
    try { await api.admin.setStock(book.id, Number(v)); toast.success('Ombor yangilandi'); onSaved(); } catch (e) { toast.error(e.message); }
  };
  return (
    <div className="flex items-center gap-1.5">
      <input type="number" min="0" value={v} onChange={(e) => setV(e.target.value)} className={`w-20 rounded-lg border px-2 py-1.5 text-sm ${book.stock <= 5 ? 'border-amber-400 bg-amber-50' : 'border-line bg-paper'}`} aria-label={`${book.title} ombori`} />
      {dirty && <button onClick={save} className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-600 text-white" aria-label="Saqlash"><Check className="h-4 w-4" /></button>}
    </div>
  );
}

export default function Books() {
  const toast = useToast();
  const [books, setBooks] = useState(null);
  const [cats, setCats] = useState([]);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);   // null | form object
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(() => {
    setError('');
    Promise.all([api.admin.books(), api.categories()]).then(([b, c]) => { setBooks(b); setCats(c); }).catch((e) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  const shown = useMemo(() => (books || []).filter((b) => `${b.title} ${b.author} ${b.category || ''}`.toLowerCase().includes(q.toLowerCase())), [books, q]);

  const openEdit = (b) => { setErrors({}); setEditing(b ? { ...b, category_id: b.category_id ?? '', cover_url: b.cover_url?.startsWith('/uploads/') ? b.cover_url : null } : { ...EMPTY, category_id: cats[0]?.id ?? '' }); };
  const set = (k) => (e) => setEditing((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    try { const { url } = await api.admin.upload(file); setEditing((f) => ({ ...f, cover_url: url })); toast.success('Rasm yuklandi'); }
    catch (e) { toast.error(e.message); } finally { setUploading(false); }
  };

  const save = async (e) => {
    e.preventDefault();
    const payload = {
      title: editing.title, author: editing.author, description: editing.description,
      price: Number(editing.price), discount_percent: Number(editing.discount_percent), stock: Number(editing.stock),
      category_id: editing.category_id === '' ? null : Number(editing.category_id), rating: Number(editing.rating),
      is_featured: Boolean(editing.is_featured), cover_url: editing.cover_url || null, cover_color: editing.cover_color,
    };
    if (!Number.isFinite(payload.price) || editing.price === '') return setErrors({ price: 'Narxni kiriting' });
    setSaving(true); setErrors({});
    try {
      if (editing.id) await api.admin.updateBook(editing.id, payload); else await api.admin.createBook(payload);
      toast.success(editing.id ? 'Kitob yangilandi' : "Kitob qo'shildi");
      setEditing(null); load();
    } catch (err) { setErrors(err.errors || {}); toast.error(err.message); } finally { setSaving(false); }
  };

  const remove = async () => {
    try { await api.admin.deleteBook(toDelete.id); toast.success("Kitob o'chirildi"); setToDelete(null); load(); } catch (e) { toast.error(e.message); }
  };

  const err = (k) => errors[k] && <p className="mt-1 text-xs text-red-600">{errors[k]}</p>;

  return (
    <div className="animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold">Kitoblar</h1>
        <button onClick={() => openEdit(null)} className="btn-primary"><Plus className="h-4 w-4" /> Yangi kitob</button>
      </div>
      <div className="relative mt-6 max-w-md"><Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kitoblar ichidan qidirish..." className="field !pl-11" /></div>

      {error ? <ErrorBox message={error} onRetry={load} /> : !books ? <div className="skeleton mt-6 h-64 rounded-2xl" /> : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-paper">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-line bg-cream text-xs uppercase tracking-wider text-ink-soft"><tr>{['Kitob', 'Kategoriya', 'Narx', 'Chegirma', 'Ombor', ''].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">
              {shown.map((b) => (
                <tr key={b.id} className="hover:bg-cream/60">
                  <td className="px-4 py-3"><div className="flex items-center gap-3"><img src={imageUrl(b.cover_url)} alt="" className="h-14 w-10 rounded object-cover" /><div className="min-w-0"><p className="truncate font-serif font-bold">{b.title}</p><p className="truncate text-xs text-ink-soft">{b.author}</p></div></div></td>
                  <td className="px-4 py-3">{b.category || '-'}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold">{formatUZS(b.price)}</td>
                  <td className="px-4 py-3">{b.discount_percent ? `${b.discount_percent}%` : '-'}</td>
                  <td className="px-4 py-3"><StockCell book={b} onSaved={load} /></td>
                  <td className="px-4 py-3"><div className="flex gap-2"><button onClick={() => openEdit(b)} className="btn-ghost !px-3 !py-1.5" aria-label="Tahrirlash"><Pencil className="h-4 w-4" /></button><button onClick={() => setToDelete(b)} className="btn-ghost !px-3 !py-1.5 hover:!border-red-500 hover:!text-red-600" aria-label="O'chirish"><Trash2 className="h-4 w-4" /></button></div></td>
                </tr>
              ))}
              {shown.length === 0 && <tr><td colSpan={6} className="p-10 text-center text-ink-soft">Kitob topilmadi.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={Boolean(editing)} onClose={() => !saving && setEditing(null)} wide label="Kitob formasi">
        {editing && (
          <form onSubmit={save} className="space-y-4 p-6 sm:p-8">
            <h2 className="pr-10 text-3xl font-bold">{editing.id ? 'Kitobni tahrirlash' : "Yangi kitob qo'shish"}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="mb-1 block text-sm font-semibold">Nomi *</label><input required className="field" value={editing.title} onChange={set('title')} />{err('title')}</div>
              <div><label className="mb-1 block text-sm font-semibold">Muallif *</label><input required className="field" value={editing.author} onChange={set('author')} />{err('author')}</div>
              <div><label className="mb-1 block text-sm font-semibold">Kategoriya</label><select className="field" value={editing.category_id} onChange={set('category_id')}><option value="">- Tanlanmagan -</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              <div><label className="mb-1 block text-sm font-semibold">Narx (so'm) *</label><input required type="number" min="0" className="field" value={editing.price} onChange={set('price')} />{err('price')}</div>
              <div><label className="mb-1 block text-sm font-semibold">Chegirma (%)</label><input type="number" min="0" max="90" className="field" value={editing.discount_percent} onChange={set('discount_percent')} />{err('discount_percent')}</div>
              <div><label className="mb-1 block text-sm font-semibold">Ombordagi soni</label><input type="number" min="0" className="field" value={editing.stock} onChange={set('stock')} />{err('stock')}</div>
              <div><label className="mb-1 block text-sm font-semibold">Reyting (0-5)</label><input type="number" step="0.1" min="0" max="5" className="field" value={editing.rating} onChange={set('rating')} /></div>
              <div><label className="mb-1 block text-sm font-semibold">Muqova rangi (rasm bo'lmasa)</label><input type="color" className="h-12 w-full cursor-pointer rounded-xl border border-line bg-paper p-1" value={editing.cover_color} onChange={set('cover_color')} /></div>
            </div>
            <div><label className="mb-1 block text-sm font-semibold">Tavsif</label><textarea rows={4} className="field" value={editing.description} onChange={set('description')} />{err('description')}</div>
            <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-dashed border-line bg-paper p-4">
              {editing.cover_url && <img src={imageUrl(editing.cover_url)} alt="" className="h-24 w-16 rounded object-cover" />}
              <label className="btn-ghost cursor-pointer">{uploading ? <Spinner className="h-4 w-4" /> : <ImagePlus className="h-4 w-4" />} Muqova yuklash (JPG/PNG/WEBP, 5MB gacha)<input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => upload(e.target.files?.[0])} /></label>
              {editing.cover_url && <button type="button" className="text-sm text-red-600" onClick={() => setEditing((f) => ({ ...f, cover_url: null }))}>Rasmni olib tashlash</button>}
              {!editing.cover_url && <span className="text-xs text-ink-soft">Rasm yuklanmasa, avtomatik muqova yaratiladi.</span>}
            </div>
            <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={editing.is_featured} onChange={set('is_featured')} className="h-4 w-4 accent-[#B66B45]" /> Bosh sahifada "Tanlangan kitoblar"da ko'rsatish</label>
            <div className="flex justify-end gap-3 pt-2"><button type="button" className="btn-ghost" onClick={() => setEditing(null)} disabled={saving}>Bekor qilish</button><button className="btn-primary" disabled={saving || uploading}>{saving && <Spinner className="h-4 w-4" />} Saqlash</button></div>
          </form>
        )}
      </Modal>

      <Modal open={Boolean(toDelete)} onClose={() => setToDelete(null)} label="O'chirishni tasdiqlash">
        {toDelete && <div className="p-6 sm:p-8"><h2 className="pr-10 text-2xl font-bold">Kitobni o'chirasizmi?</h2><p className="mt-2 text-ink-soft">“{toDelete.title}” butunlay o'chiriladi. Oldingi buyurtmalar tarixi saqlanib qoladi.</p><div className="mt-6 flex justify-end gap-3"><button className="btn-ghost" onClick={() => setToDelete(null)}>Bekor qilish</button><button className="btn-danger" onClick={remove}>Ha, o'chirish</button></div></div>}
      </Modal>
    </div>
  );
}
