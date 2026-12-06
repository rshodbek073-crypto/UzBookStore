import { Link, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { formatUZS, formatDateTime } from '../lib/format';

export default function Success() {
  const { orderNo } = useParams();
  let info = null;
  try { const s = JSON.parse(sessionStorage.getItem('uzbookstore_last_order') || 'null'); if (s && String(s.order_no) === orderNo) info = s; } catch { /* ignore */ }
  return (
    <div className="container-x flex min-h-[60vh] items-center justify-center py-16">
      <div className="w-full max-w-lg animate-pop rounded-3xl border border-line bg-paper p-8 text-center shadow-card sm:p-12">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-100 text-emerald-600"><CheckCircle2 className="h-11 w-11" /></div>
        <h1 className="mt-6 text-3xl font-bold">Buyurtma qabul qilindi!</h1>
        <p className="mt-2 text-ink-soft">{info?.name ? `Rahmat, ${info.name.split(' ')[0]}! ` : ''}Tez orada operatorimiz siz bilan bog'lanadi.</p>
        <div className="mt-6 rounded-2xl bg-cream p-5">
          <p className="text-sm text-ink-soft">Buyurtma raqami</p>
          <p className="font-serif text-3xl font-extrabold text-accent">#{orderNo}</p>
          {info && <p className="mt-2 text-sm text-ink-soft">{formatUZS(info.total)} · {formatDateTime(info.created_at)}</p>}
        </div>
        <Link to="/kitoblar" className="btn-primary mt-8 px-8 py-3.5">Xaridni davom ettirish</Link>
      </div>
    </div>
  );
}
