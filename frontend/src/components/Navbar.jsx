import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { BookOpen, Search, ShoppingBag, Menu, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { count, openCart } = useCart();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [menu, setMenu] = useState(false);

  useEffect(() => { setMenu(false); }, [pathname]);
  useEffect(() => { if (pathname === '/kitoblar') setQ(params.get('q') || ''); }, [pathname, params]);

  // Live search: results appear while typing.
  useEffect(() => {
    const t = setTimeout(() => {
      const current = params.get('q') || '';
      if (q.trim() === current.trim()) return;
      if (q.trim()) navigate(`/kitoblar?q=${encodeURIComponent(q.trim())}`, { replace: pathname === '/kitoblar' });
      else if (pathname === '/kitoblar') { const p = new URLSearchParams(params); p.delete('q'); navigate(`/kitoblar?${p}`, { replace: true }); }
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const submit = (e) => { e.preventDefault(); navigate(`/kitoblar${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`); };
  const link = ({ isActive }) => `text-sm font-semibold transition hover:text-accent ${isActive ? 'text-accent' : 'text-ink'}`;

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-cream/90 backdrop-blur-md">
      <div className="container-x flex h-16 items-center gap-4 lg:h-20 lg:gap-8">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="UzBookStore bosh sahifa">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-white shadow"><BookOpen className="h-5 w-5" /></span>
          <span className="hidden font-serif text-2xl font-extrabold tracking-tight sm:block">UzBookStore</span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          <NavLink to="/" end className={link}>Bosh sahifa</NavLink>
          <NavLink to="/kitoblar" className={link}>Kitoblar</NavLink>
          <a href="/#aksiyalar" className="text-sm font-semibold hover:text-accent">Aksiyalar</a>
          <a href="#aloqa" className="text-sm font-semibold hover:text-accent">Aloqa</a>
        </nav>

        <form onSubmit={submit} className="relative mx-auto hidden max-w-xl flex-1 md:block" role="search">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kitob, muallif yoki kategoriya qidirish..." className="w-full rounded-full border border-line bg-paper py-2.5 pl-11 pr-10 text-sm transition focus:border-accent focus:ring-4 focus:ring-accent/10" aria-label="Qidiruv" />
          {q && <button type="button" onClick={() => setQ('')} aria-label="Tozalash" className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink"><X className="h-4 w-4" /></button>}
        </form>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <button onClick={openCart} className="relative grid h-11 w-11 place-items-center rounded-full border border-line bg-paper transition hover:border-accent hover:text-accent" aria-label={`Savat, ${count} ta mahsulot`}>
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && <span key={count} className="absolute -right-1 -top-1 grid h-5 min-w-5 animate-pop place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-white">{count}</span>}
          </button>
          <button onClick={() => setMenu((m) => !m)} className="grid h-11 w-11 place-items-center rounded-full border border-line bg-paper lg:hidden" aria-label="Menyu">{menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>

      <div className="container-x pb-3 md:hidden">
        <form onSubmit={submit} className="relative" role="search">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Qidirish..." className="w-full rounded-full border border-line bg-paper py-2.5 pl-11 pr-4 text-sm focus:border-accent" aria-label="Qidiruv" />
        </form>
      </div>

      {menu && (
        <nav className="container-x animate-fade-in space-y-1 border-t border-line pb-4 pt-3 lg:hidden">
          {[['/', 'Bosh sahifa'], ['/kitoblar', 'Kitoblar'], ['/#aksiyalar', 'Aksiyalar']].map(([to, label]) => (
            <Link key={to} to={to} className="block rounded-xl px-3 py-2.5 font-semibold hover:bg-paper">{label}</Link>
          ))}
          <a href="#aloqa" onClick={() => setMenu(false)} className="block rounded-xl px-3 py-2.5 font-semibold hover:bg-paper">Aloqa</a>
        </nav>
      )}
    </header>
  );
}
