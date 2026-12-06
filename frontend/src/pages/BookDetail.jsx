import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, Minus, Plus, ShoppingBag, Truck, ShieldCheck, BookX } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import BookCard, { useAddToCart } from '../components/BookCard';
import QuickView from '../components/QuickView';
import { EmptyState, Rating } from '../components/ui';
import { formatUZS } from '../lib/format';
import { imageUrl } from '../services/api';

export default function BookDetail() {
  const { id } = useParams();
  const { books, loading } = useCatalog();
  const { openCart } = useCart();
  const addToCart = useAddToCart();
  const [qty, setQty] = useState(1);
  const [quick, setQuick] = useState(null);
  const book = books.find((b) => b.id === Number(id));

  useEffect(() => { setQty(1); window.scrollTo({ top: 0 }); }, [id]);

  if (loading) return <div className="container-x grid gap-10 py-12 md:grid-cols-[380px_1fr]"><div className="skeleton aspect-[2/3] rounded-2xl" /><div className="space-y-4"><div className="skeleton h-10 w-3/4 rounded" /><div className="skeleton h-5 w-1/3 rounded" /><div className="skeleton h-32 w-full rounded" /></div></div>;
  if (!book) return <EmptyState icon={BookX} title="Kitob topilmadi" text="Bu kitob o'chirilgan yoki mavjud emas." action={<Link to="/kitoblar" className="btn-primary">Barcha kitoblar</Link>} />;

  const related = books.filter((b) => b.category_id === book.category_id && b.id !== book.id).slice(0, 4);
  const inStock = book.stock > 0;

  return (
    <div className="container-x py-8 lg:py-12">
      <nav className="mb-6 flex flex-wrap items-center gap-1 text-sm text-ink-soft" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-accent">Bosh sahifa</Link><ChevronRight className="h-4 w-4" />
        <Link to="/kitoblar" className="hover:text-accent">Kitoblar</Link><ChevronRight className="h-4 w-4" />
        {book.category && <><Link to={`/kitoblar?category=${book.category_slug}`} className="hover:text-accent">{book.category}</Link><ChevronRight className="h-4 w-4" /></>}
        <span className="line-clamp-1 font-medium text-ink">{book.title}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-[minmax(280px,380px)_1fr] lg:gap-14">
        <div className="relative mx-auto w-full max-w-sm animate-fade-up">
          <img src={imageUrl(book.cover_url)} alt={`${book.title} muqovasi`} className="w-full rounded-2xl object-cover shadow-lift" />
          {book.discount_percent > 0 && <span className="absolute left-4 top-4 rounded-full bg-accent px-3 py-1.5 text-sm font-bold text-white shadow">-{book.discount_percent}%</span>}
        </div>

        <div className="animate-fade-up" style={{ animationDelay: '80ms' }}>
          <Link to={`/kitoblar?category=${book.category_slug}`} className="text-xs font-bold uppercase tracking-widest text-accent">{book.category}</Link>
          <h1 className="mt-2 text-4xl font-extrabold leading-tight lg:text-5xl">{book.title}</h1>
          <p className="mt-2 text-lg text-ink-soft">Muallif: <span className="font-semibold text-ink">{book.author}</span></p>
          <div className="mt-3 flex items-center gap-3"><Rating value={book.rating} /><span className="text-sm text-ink-soft">{book.sold} ta sotilgan</span></div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-4xl font-bold">{formatUZS(book.final_price)}</span>
            {book.discount_percent > 0 && <span className="text-lg text-ink-soft line-through">{formatUZS(book.price)}</span>}
          </div>
          <p className={`mt-2 inline-flex items-center gap-2 text-sm font-semibold ${inStock ? 'text-emerald-700' : 'text-red-600'}`}>
            <span className={`h-2 w-2 rounded-full ${inStock ? 'bg-emerald-500' : 'bg-red-500'}`} /> {inStock ? `Mavjud - omborda ${book.stock} dona` : 'Hozircha tugagan'}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-line bg-paper">
              <button aria-label="Kamaytirish" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-12 w-12 place-items-center hover:text-accent"><Minus className="h-4 w-4" /></button>
              <span className="w-10 text-center font-semibold">{qty}</span>
              <button aria-label="Ko'paytirish" onClick={() => setQty((q) => Math.min(book.stock || 1, q + 1))} className="grid h-12 w-12 place-items-center hover:text-accent"><Plus className="h-4 w-4" /></button>
            </div>
            <button disabled={!inStock} onClick={() => addToCart(book, qty)} className="btn-primary px-8 py-3.5 text-base"><ShoppingBag className="h-5 w-5" /> Savatga qo'shish</button>
            <button disabled={!inStock} onClick={() => { addToCart(book, qty); openCart(); }} className="btn-dark px-6 py-3.5 text-base">Hoziroq olish</button>
          </div>

          <div className="mt-8 border-t border-line pt-6">
            <h2 className="text-xl font-bold">Kitob haqida</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-soft">{book.description || "Tavsif hozircha qo'shilmagan."}</p>
          </div>
          <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            <li className="flex items-center gap-3 rounded-2xl border border-line bg-paper p-4"><Truck className="h-5 w-5 text-accent" /> Butun O'zbekiston bo'ylab yetkazish</li>
            <li className="flex items-center gap-3 rounded-2xl border border-line bg-paper p-4"><ShieldCheck className="h-5 w-5 text-accent" /> Asl nusxa kafolati</li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 text-3xl font-bold">O'xshash kitoblar</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">{related.map((b, i) => <BookCard key={b.id} book={b} index={i} onQuickView={setQuick} />)}</div>
        </section>
      )}
      <QuickView book={quick} onClose={() => setQuick(null)} />
    </div>
  );
}
