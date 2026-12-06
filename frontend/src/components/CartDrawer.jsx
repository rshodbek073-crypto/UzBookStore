import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { EmptyState } from './ui';
import { formatUZS } from '../lib/format';
import { imageUrl } from '../services/api';

export default function CartDrawer() {
  const { open, closeCart, items, subtotal, savings, setQty, remove, count } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && closeCart();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, closeCart]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Savat">
      <div className="absolute inset-0 animate-fade-in bg-ink-dark/50 backdrop-blur-sm" onClick={closeCart} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md animate-slide-in flex-col bg-cream shadow-lift">
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-2xl font-bold">Savat <span className="text-base font-normal text-ink-soft">({count})</span></h2>
          <button onClick={closeCart} aria-label="Yopish" className="grid h-9 w-9 place-items-center rounded-full hover:bg-paper"><X className="h-5 w-5" /></button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 items-center">
            <EmptyState icon={ShoppingBag} title="Savatingiz bo'sh" text="Yoqqan kitoblaringizni savatga qo'shing - ular shu yerda kutib turadi." action={<Link to="/kitoblar" onClick={closeCart} className="btn-primary">Kitoblarni ko'rish</Link>} />
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {items.map(({ book, qty }) => (
                <li key={book.id} className="flex gap-4 rounded-2xl border border-line bg-paper p-3">
                  <Link to={`/kitob/${book.id}`} onClick={closeCart}><img src={imageUrl(book.cover_url)} alt="" className="h-24 w-16 rounded-lg object-cover" /></Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link to={`/kitob/${book.id}`} onClick={closeCart} className="line-clamp-2 font-serif font-bold leading-snug hover:text-accent">{book.title}</Link>
                    <p className="truncate text-xs text-ink-soft">{book.author}</p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center rounded-full border border-line">
                        <button aria-label="Kamaytirish" onClick={() => setQty(book.id, qty - 1)} className="grid h-8 w-8 place-items-center hover:text-accent"><Minus className="h-3.5 w-3.5" /></button>
                        <span className="w-7 text-center text-sm font-semibold">{qty}</span>
                        <button aria-label="Ko'paytirish" disabled={qty >= book.stock} onClick={() => setQty(book.id, qty + 1)} className="grid h-8 w-8 place-items-center hover:text-accent disabled:opacity-30"><Plus className="h-3.5 w-3.5" /></button>
                      </div>
                      <span className="text-sm font-bold">{formatUZS(book.final_price * qty)}</span>
                    </div>
                  </div>
                  <button onClick={() => remove(book.id)} aria-label="O'chirish" className="self-start text-ink-soft hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
            <footer className="space-y-3 border-t border-line bg-paper px-5 py-5">
              {savings > 0 && <div className="flex justify-between text-sm text-emerald-700"><span>Chegirma</span><span>-{formatUZS(savings)}</span></div>}
              <div className="flex justify-between text-sm text-ink-soft"><span>Oraliq summa</span><span>{formatUZS(subtotal)}</span></div>
              <div className="flex justify-between text-lg font-bold"><span>Jami</span><span>{formatUZS(subtotal)}</span></div>
              <Link to="/checkout" onClick={closeCart} className="btn-primary w-full py-3.5 text-base">Buyurtma berish</Link>
              <button onClick={closeCart} className="w-full text-center text-sm font-medium text-ink-soft hover:text-accent">Xarid qilishni davom ettirish</button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
