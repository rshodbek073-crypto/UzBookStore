import { Link } from 'react-router-dom';
import { ShoppingBag, Eye } from 'lucide-react';
import { Rating } from './ui';
import { formatUZS } from '../lib/format';
import { imageUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export function useAddToCart() {
  const cart = useCart();
  const toast = useToast();
  return (book, qty = 1) => {
    if (book.stock <= 0) return toast.error('Bu kitob hozircha tugagan');
    const r = cart.add(book, qty);
    if (r === 'max') toast.info(`Omborda atigi ${book.stock} dona bor`);
    else toast.success(`"${book.title}" savatga qo'shildi`);
  };
}

export default function BookCard({ book, onQuickView, index = 0 }) {
  const addToCart = useAddToCart();
  const out = book.stock <= 0;
  return (
    <article
      className="group flex animate-fade-up flex-col rounded-2xl border border-line bg-paper p-3 transition duration-300 hover:-translate-y-1 hover:shadow-lift"
      style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
    >
      <div className="relative overflow-hidden rounded-xl bg-cream">
        <Link to={`/kitob/${book.id}`} aria-label={book.title}>
          <img src={imageUrl(book.cover_url)} alt={`${book.title} muqovasi`} loading="lazy" className="aspect-[2/3] w-full object-cover transition duration-500 group-hover:scale-105" />
        </Link>
        {book.discount_percent > 0 && (
          <span className="absolute left-2 top-2 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-white shadow">-{book.discount_percent}%</span>
        )}
        {out && <span className="absolute inset-x-0 bottom-0 bg-ink-dark/80 py-1.5 text-center text-xs font-semibold text-cream">Tugagan</span>}
        <button
          onClick={() => onQuickView(book)}
          className="absolute bottom-3 right-3 inline-flex translate-y-2 items-center gap-1.5 rounded-full bg-paper/95 px-3 py-1.5 text-xs font-semibold opacity-0 shadow transition duration-300 hover:text-accent group-hover:translate-y-0 group-hover:opacity-100 focus:translate-y-0 focus:opacity-100 max-md:translate-y-0 max-md:opacity-100"
        >
          <Eye className="h-3.5 w-3.5" /> Tez ko'rish
        </button>
      </div>
      <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">{book.category}</p>
        <Link to={`/kitob/${book.id}`} className="mt-1 line-clamp-2 font-serif text-base font-bold leading-snug hover:text-accent">{book.title}</Link>
        <p className="mt-0.5 line-clamp-1 text-sm text-ink-soft">{book.author}</p>
        <div className="mt-2"><Rating value={book.rating} /></div>
        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold">{formatUZS(book.final_price)}</span>
            {book.discount_percent > 0 && <span className="text-xs text-ink-soft line-through">{formatUZS(book.price)}</span>}
          </div>
          <button onClick={() => addToCart(book)} disabled={out} className="btn-primary mt-3 w-full">
            <ShoppingBag className="h-4 w-4" /> {out ? 'Tugagan' : 'Savatga'}
          </button>
        </div>
      </div>
    </article>
  );
}
