import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Wallet, Sparkles, AlertTriangle } from 'lucide-react';
import { api } from '../../services/api';
import { formatUZS } from '../../lib/format';
import { ErrorBox } from '../../components/ui';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.admin.stats().then(setStats).catch((e) => setError(e.message)); }, []);
  if (error) return <ErrorBox message={error} />;
  if (!stats) return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}</div>;
  const cards = [
    ['Jami buyurtmalar', stats.total_orders, ShoppingBag, 'text-accent bg-accent/10'],
    ['Jami daromad', formatUZS(stats.revenue), Wallet, 'text-emerald-700 bg-emerald-100'],
    ['Yangi buyurtmalar', stats.new_orders, Sparkles, 'text-blue-700 bg-blue-100'],
    ['Kam qolgan kitoblar', stats.low_stock, AlertTriangle, 'text-amber-700 bg-amber-100'],
  ];
  return (
    <div className="animate-fade-up">
      <h1 className="text-4xl font-bold">Dashboard</h1>
      <p className="mt-1 text-ink-soft">Bekor qilingan buyurtmalar daromadga kiritilmagan.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, Icon, tone]) => (
          <div key={label} className="rounded-2xl border border-line bg-paper p-5 shadow-card">
            <div className={`grid h-11 w-11 place-items-center rounded-xl ${tone}`}><Icon className="h-5 w-5" /></div>
            <p className="mt-4 text-sm text-ink-soft">{label}</p>
            <p className="mt-1 text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-paper p-6">
          <h2 className="text-xl font-bold">Holat bo'yicha</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {stats.by_status.length === 0 && <li className="text-ink-soft">Hali buyurtmalar yo'q.</li>}
            {stats.by_status.map((s) => <li key={s.status} className="flex justify-between rounded-xl bg-cream px-4 py-2.5"><span>{s.status}</span><b>{s.count}</b></li>)}
          </ul>
        </section>
        <section className="rounded-2xl border border-line bg-paper p-6">
          <h2 className="text-xl font-bold">Ombor</h2>
          <p className="mt-4 text-sm text-ink-soft">Kitob nomlari: <b className="text-ink">{stats.books}</b> · Jami dona: <b className="text-ink">{stats.units}</b></p>
          <div className="mt-5 flex flex-wrap gap-3"><Link to="/admin/orders" className="btn-primary">Buyurtmalarni ko'rish</Link><Link to="/admin/books" className="btn-ghost">Kitoblarni boshqarish</Link></div>
        </section>
      </div>
    </div>
  );
}
