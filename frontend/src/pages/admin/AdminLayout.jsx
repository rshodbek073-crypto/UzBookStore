import { NavLink, Navigate, Outlet, Link } from 'react-router-dom';
import { LayoutDashboard, PackageSearch, Library, Tags, LogOut, Store } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const nav = [['/admin', 'Dashboard', LayoutDashboard, true], ['/admin/orders', 'Buyurtmalar', PackageSearch], ['/admin/books', 'Kitoblar', Library], ['/admin/categories', 'Kategoriyalar', Tags]];

export default function AdminLayout() {
  const { isAuthed, email, logout } = useAuth();
  if (!isAuthed) return <Navigate to="/admin/login" replace />;
  const cls = ({ isActive }) => `flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-accent text-white shadow' : 'text-ink hover:bg-cream'}`;
  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="border-b border-line bg-paper lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-4 py-4 lg:block lg:px-5 lg:py-6">
          <Link to="/admin" className="font-serif text-2xl font-extrabold">UzBookStore <span className="font-sans text-xs font-semibold text-accent">ADMIN</span></Link>
          <p className="mt-1 hidden truncate text-xs text-ink-soft lg:block">{email}</p>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3 lg:pb-0">
          {nav.map(([to, label, Icon, end]) => <NavLink key={to} to={to} end={end} className={cls}><Icon className="h-4 w-4" />{label}</NavLink>)}
          <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink-soft hover:bg-cream lg:mt-4"><Store className="h-4 w-4" />Do'konni ko'rish</Link>
          <button onClick={logout} className="flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" />Chiqish</button>
        </nav>
      </aside>
      <main className="min-w-0 p-4 sm:p-6 lg:p-10"><Outlet /></main>
    </div>
  );
}
