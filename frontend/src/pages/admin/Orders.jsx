import { useCallback, useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { api, imageUrl } from '../../services/api';
import { formatDateTime, formatUZS } from '../../lib/format';
import { ErrorBox, Modal, Spinner } from '../../components/ui';
import { useToast } from '../../context/ToastContext';

export const STATUSES = ['Yangi', 'Tasdiqlandi', 'Yetkazilmoqda', 'Yetkazib berildi', 'Bekor qilindi'];
const TONE = { Yangi: 'bg-blue-100 text-blue-800', Tasdiqlandi: 'bg-amber-100 text-amber-800', Yetkazilmoqda: 'bg-purple-100 text-purple-800', 'Yetkazib berildi': 'bg-emerald-100 text-emerald-800', 'Bekor qilindi': 'bg-red-100 text-red-800' };
export const StatusBadge = ({ status }) => <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${TONE[status]}`}>{status}</span>;

export default function Orders() {
  const toast = useToast();
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  const [detail, setDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => { setError(''); api.admin.orders(filter).then(setOrders).catch((e) => setError(e.message)); }, [filter]);
  useEffect(load, [load]);

  const open = async (id) => {
    setLoadingDetail(true);
    try { setDetail(await api.admin.order(id)); } catch (e) { toast.error(e.message); } finally { setLoadingDetail(false); }
  };
  const changeStatus = async (status) => {
    setSaving(true);
    try {
      const upd = await api.admin.setStatus(detail.id, status);
      setDetail((d) => ({ ...d, status: upd.status }));
      toast.success(`Holat: ${status}`);
      load();
    } catch (e) { toast.error(e.message); } finally { setSaving(false); }
  };

  return (
    <div className="animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold">Buyurtmalar</h1>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="field !w-auto !py-2" aria-label="Holat bo'yicha filtr">
          <option value="">Barcha holatlar</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {error ? <ErrorBox message={error} onRetry={load} /> : !orders ? <div className="skeleton mt-6 h-64 rounded-2xl" /> : orders.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-dashed border-line p-10 text-center text-ink-soft">Buyurtmalar topilmadi.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-paper">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line bg-cream text-xs uppercase tracking-wider text-ink-soft"><tr>{['ID', 'Mijoz', 'Telefon', 'Viloyat', 'Summa', 'Sana (Toshkent)', 'Holat', ''].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-cream/60">
                  <td className="px-4 py-3 font-bold text-accent">#{o.order_no}</td>
                  <td className="px-4 py-3 font-medium">{o.full_name}</td>
                  <td className="px-4 py-3">{o.phone}</td>
                  <td className="px-4 py-3">{o.region}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold">{formatUZS(o.total)}</td>
                  <td className="whitespace-nowrap px-4 py-3">{formatDateTime(o.created_at)}</td>
                  <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                  <td className="px-4 py-3"><button onClick={() => open(o.id)} className="btn-ghost !px-3 !py-1.5" aria-label={`#${o.order_no} tafsilotlari`}><Eye className="h-4 w-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {loadingDetail && <div className="fixed inset-0 z-[90] grid place-items-center bg-ink-dark/30"><Spinner className="h-8 w-8 text-white" /></div>}
      <Modal open={Boolean(detail)} onClose={() => setDetail(null)} wide label="Buyurtma tafsilotlari">
        {detail && (
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-3 pr-10"><h2 className="text-3xl font-bold">Buyurtma #{detail.order_no}</h2><StatusBadge status={detail.status} /></div>
            <p className="mt-1 text-sm text-ink-soft">{formatDateTime(detail.created_at)} (Asia/Tashkent) · Telegram: {detail.telegram_sent ? 'yuborilgan' : 'yuborilmagan'}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-paper p-4 text-sm"><h3 className="font-sans text-xs font-bold uppercase tracking-wider text-ink-soft">Mijoz</h3><p className="mt-2 font-semibold">{detail.full_name}</p><a href={`tel:${detail.phone}`} className="text-accent">{detail.phone}</a></div>
              <div className="rounded-2xl border border-line bg-paper p-4 text-sm"><h3 className="font-sans text-xs font-bold uppercase tracking-wider text-ink-soft">Yetkazish</h3><p className="mt-2 font-semibold">{detail.region}, {detail.district}</p><p>{detail.address}</p>{detail.notes && <p className="mt-1 italic text-ink-soft">“{detail.notes}”</p>}</div>
            </div>
            <ul className="mt-5 divide-y divide-line rounded-2xl border border-line bg-paper">
              {detail.items.map((it) => (
                <li key={it.id} className="flex items-center gap-3 p-3">
                  <img src={imageUrl(it.cover_url)} alt="" className="h-16 w-11 rounded object-cover" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
                  <div className="min-w-0 flex-1"><p className="truncate font-serif font-bold">{it.title}</p><p className="text-xs text-ink-soft">{it.author} · {it.quantity} × {formatUZS(it.unit_price)}</p></div>
                  <b className="text-sm">{formatUZS(it.quantity * it.unit_price)}</b>
                </li>
              ))}
              <li className="flex justify-between p-4 text-lg font-bold"><span>Jami</span><span>{formatUZS(detail.total)}</span></li>
            </ul>
            <div className="mt-6">
              <p className="mb-2 text-sm font-semibold">Holatni o'zgartirish</p>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((s) => (
                  <button key={s} disabled={saving || s === detail.status || detail.status === 'Bekor qilindi'} onClick={() => changeStatus(s)}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed ${s === detail.status ? 'border-ink-dark bg-ink-dark text-cream' : 'border-line bg-paper hover:border-accent hover:text-accent disabled:opacity-40'}`}>{s}</button>
                ))}
              </div>
              {detail.status === 'Bekor qilindi' && <p className="mt-2 text-xs text-ink-soft">Bekor qilingan buyurtma holatini o'zgartirib bo'lmaydi.</p>}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
