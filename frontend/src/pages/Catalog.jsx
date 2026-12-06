import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SearchX, ArrowUpDown } from 'lucide-react';
import CategoryBar from '../components/CategoryBar';
import BookCard from '../components/BookCard';
import QuickView from '../components/QuickView';
import { BookCardSkeleton, EmptyState, ErrorBox } from '../components/ui';
import { useCatalog } from '../context/CatalogContext';
import { filterBooks, sortBooks } from '../lib/search';

const SORTS = [['', 'Tavsiya etilgan'], ['cheap', 'Avval arzonlari'], ['expensive', 'Avval qimmatlari'], ['popular', 'Eng ommabop'], ['new', 'Eng yangi']];
const PAGE = 12;

export default function Catalog() {
  const { books, loading, error, reload } = useCatalog();
  const [params, setParams] = useSearchParams();
  const [quick, setQuick] = useState(null);
  const [limit, setLimit] = useState(PAGE);
  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const sort = SORTS.some(([v]) => v === params.get('sort')) ? params.get('sort') || '' : '';

  const update = (patch) => {
    const p = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    setParams(p, { replace: true });
    setLimit(PAGE);
  };
  const results = useMemo(() => sortBooks(filterBooks(books, { q, category }), sort), [books, q, category, sort]);

  return (
    <div className="container-x py-8 lg:py-12">
      <div className="mb-6">
        <h1 className="text-4xl font-bold">{q ? <>"{q}" bo'yicha natijalar</> : 'Barcha kitoblar'}</h1>
        {!loading && <p className="mt-1 text-ink-soft">{results.length} ta kitob topildi</p>}
      </div>

      <CategoryBar active={category} onSelect={(slug) => update({ category: slug })} />

      <div className="mb-6 mt-5 flex items-center justify-end gap-2">
        <label htmlFor="sort" className="flex items-center gap-1.5 text-sm font-medium text-ink-soft"><ArrowUpDown className="h-4 w-4" /> Saralash:</label>
        <select id="sort" value={sort} onChange={(e) => update({ sort: e.target.value })} className="rounded-full border border-line bg-paper px-4 py-2 text-sm font-semibold focus:border-accent">
          {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      {error ? <ErrorBox message={error} onRetry={reload} /> : loading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <BookCardSkeleton key={i} />)}</div>
      ) : results.length === 0 ? (
        <EmptyState icon={SearchX} title="Hech narsa topilmadi" text={q ? `"${q}" bo'yicha kitob topilmadi. Boshqa so'z yoki muallif nomini sinab ko'ring.` : "Bu kategoriyada hozircha kitoblar yo'q."} action={<Link to="/kitoblar" className="btn-primary">Filtrlarni tozalash</Link>} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {results.slice(0, limit).map((b, i) => <BookCard key={b.id} book={b} index={i} onQuickView={setQuick} />)}
          </div>
          {results.length > limit && (
            <div className="mt-10 text-center"><button onClick={() => setLimit((l) => l + PAGE)} className="btn-ghost px-8 py-3">Ko'proq ko'rsatish ({results.length - limit})</button></div>
          )}
        </>
      )}
      <QuickView book={quick} onClose={() => setQuick(null)} />
    </div>
  );
}
