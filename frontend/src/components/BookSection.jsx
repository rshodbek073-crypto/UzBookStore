import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import BookCard from './BookCard';
import { BookCardSkeleton } from './ui';

export default function BookSection({ id, title, subtitle, books, loading, onQuickView, to }) {
  if (!loading && books.length === 0) return null;
  return (
    <section id={id} className="container-x mt-16 scroll-mt-28">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
          {subtitle && <p className="mt-1 text-ink-soft">{subtitle}</p>}
        </div>
        {to && <Link to={to} className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-accent hover:gap-2.5 sm:inline-flex">Barchasi <ArrowRight className="h-4 w-4 transition-all" /></Link>}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {loading ? Array.from({ length: 4 }, (_, i) => <BookCardSkeleton key={i} />) : books.slice(0, 4).map((b, i) => <BookCard key={b.id} book={b} index={i} onQuickView={onQuickView} />)}
      </div>
    </section>
  );
}
