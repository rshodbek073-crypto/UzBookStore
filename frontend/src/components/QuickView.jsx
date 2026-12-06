import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { Modal, Rating } from './ui';
import { useAddToCart } from './BookCard';
import { formatUZS } from '../lib/format';
import { imageUrl } from '../services/api';

export default function QuickView({ book, onClose }) {
  const [qty, setQty] = useState(1);
  const addToCart = useAddToCart();
  useEffect(() => setQty(1), [book]);
  if (!book) return null;
  return (
    <Modal open={Boolean(book)} onClose={onClose} wide label={book.title}>
      <div className="grid gap-6 p-5 sm:grid-cols-[260px_1fr] sm:p-8">
        <img src={imageUrl(book.cover_url)} alt={book.title} className="mx-auto w-48 rounded-xl object-cover shadow-lift sm:w-full" />
        <div className="flex flex-col">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">{book.category}</p>
          <h2 className="mt-1 text-3xl font-bold leading-tight">{book.title}</h2>
          <p className="mt-1 text-ink-soft">{book.author}</p>
          <div className="mt-3"><Rating value={book.rating} /></div>
          <p className="mt-4 line-clamp-5 text-sm leading-relaxed text-ink-soft">{book.description}</p>
          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-2xl font-bold">{formatUZS(book.final_price)}</span>
            {book.discount_percent > 0 && <span className="text-sm text-ink-soft line-through">{formatUZS(book.price)}</span>}
          </div>
          <p className={`mt-1 text-sm font-medium ${book.stock > 0 ? 'text-emerald-700' : 'text-red-600'}`}>{book.stock > 0 ? `Mavjud (${book.stock} dona)` : 'Tugagan'}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-line bg-paper">
              <button aria-label="Kamaytirish" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-10 w-10 place-items-center hover:text-accent"><Minus className="h-4 w-4" /></button>
              <span className="w-8 text-center text-sm font-semibold">{qty}</span>
              <button aria-label="Ko'paytirish" onClick={() => setQty((q) => Math.min(book.stock || 1, q + 1))} className="grid h-10 w-10 place-items-center hover:text-accent"><Plus className="h-4 w-4" /></button>
            </div>
            <button disabled={book.stock <= 0} onClick={() => { addToCart(book, qty); onClose(); }} className="btn-primary"><ShoppingBag className="h-4 w-4" /> Savatga qo'shish</button>
            <Link to={`/kitob/${book.id}`} onClick={onClose} className="btn-ghost">Batafsil <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </div>
    </Modal>
  );
}
