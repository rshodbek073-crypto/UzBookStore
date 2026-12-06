import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { ErrorBox, Modal, Spinner } from '../../components/ui';
import { useToast } from '../../context/ToastContext';

export default function Categories() {
  const toast = useToast();
  const [cats, setCats] = useState(null);
  const [counts, setCounts] = useState({});
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(() => {
    setError('');
    Promise.all([api.categories(), api.admin.books()]).then(([c, b]) => {
      setCats(c);
      setCounts(b.reduce((m, x) => ({ ...m, [x.category_id]: (m[x.category_id] || 0) + 1 }), {}));
    }).catch((e) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    const body = { name: editing.name, is_main: editing.is_main, sort_order: Number(editing.sort_order) };
    try {
      if (editing.id) await api.admin.updateCategory(editing.id, body); else await api.admin.createCategory(body);
      toast.success('Saqlandi'); setEditing(null); load();
    } catch (err) { toast.error(err.errors?.name || err.message); } finally { setSaving(false); }
  };
  const remove = async () => {
    try { await api.admin.deleteCategory(toDelete.id); toast.success("O'chirildi"); setToDelete(null); load(); } catch (e) { toast.error(e.message); setToDelete(null); }
  };
  const mainCount = (cats || []).filter((c) => c.is_main).length;

  return (
    <div className="animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold">Kategoriyalar</h1>
        <button onClick={() => setEditing({ name: '', is_main: false, sort_order: 50 })} className="btn-primary"><Plus className="h-4 w-4" /> Yangi kategoriya</button>
      </div>
      <p className="mt-1 text-sm text-ink-soft">"Asosiy" belgilangan dastlabki 5 ta kategoriya do'kon sahifasidagi qatorda ko'rinadi, qolganlari "Boshqasi" menyusida. Hozir asosiy: {mainCount}.</p>
      {error ? <ErrorBox message={error} onRetry={load} /> : !cats ? <div className="skeleton mt-6 h-64 rounded-2xl" /> : (
        <ul className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-paper">
          {cats.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1"><p className="font-semibold">{c.name}</p><p className="text-xs text-ink-soft">{counts[c.id] || 0} ta kitob · tartib: {c.sort_order}</p></div>
              {c.is_main && <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">Asosiy</span>}
              <button onClick={() => setEditing({ ...c })} className="btn-ghost !px-3 !py-1.5" aria-label="Tahrirlash"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => setToDelete(c)} className="btn-ghost !px-3 !py-1.5 hover:!border-red-500 hover:!text-red-600" aria-label="O'chirish"><Trash2 className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
      <Modal open={Boolean(editing)} onClose={() => !saving && setEditing(null)} label="Kategoriya formasi">
        {editing && (
          <form onSubmit={save} className="space-y-4 p-6 sm:p-8">
            <h2 className="pr-10 text-2xl font-bold">{editing.id ? 'Kategoriyani tahrirlash' : 'Yangi kategoriya'}</h2>
            <div><label className="mb-1 block text-sm font-semibold">Nomi</label><input required minLength={2} className="field" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
            <div><label className="mb-1 block text-sm font-semibold">Tartib raqami (kichigi oldinda)</label><input type="number" min="0" max="999" className="field" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: e.target.value })} /></div>
            <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-[#B66B45]" checked={editing.is_main} onChange={(e) => setEditing({ ...editing, is_main: e.target.checked })} /> Asosiy kategoriya (qatorda ko'rinadi)</label>
            <div className="flex justify-end gap-3"><button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Bekor qilish</button><button className="btn-primary" disabled={saving}>{saving && <Spinner className="h-4 w-4" />} Saqlash</button></div>
          </form>
        )}
      </Modal>
      <Modal open={Boolean(toDelete)} onClose={() => setToDelete(null)} label="O'chirishni tasdiqlash">
        {toDelete && <div className="p-6 sm:p-8"><h2 className="pr-10 text-2xl font-bold">Kategoriyani o'chirasizmi?</h2><p className="mt-2 text-ink-soft">“{toDelete.name}” o'chiriladi. Ichida kitoblar bo'lsa, o'chirish mumkin emas.</p><div className="mt-6 flex justify-end gap-3"><button className="btn-ghost" onClick={() => setToDelete(null)}>Bekor qilish</button><button className="btn-danger" onClick={remove}>Ha, o'chirish</button></div></div>}
      </Modal>
    </div>
  );
}
