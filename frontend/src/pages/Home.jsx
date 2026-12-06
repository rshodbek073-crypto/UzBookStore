import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Hero from '../components/Hero';
import CategoryBar from '../components/CategoryBar';
import BookSection from '../components/BookSection';
import QuickView from '../components/QuickView';
import { ErrorBox } from '../components/ui';
import { useCatalog } from '../context/CatalogContext';

export default function Home() {
  const { books, loading, error, reload } = useCatalog();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const [quick, setQuick] = useState(null);

  useEffect(() => {
    if (hash && !loading) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  }, [hash, loading]);

  const featured = books.filter((b) => b.is_featured);
  const best = [...books].sort((a, b) => b.sold - a.sold);
  const fresh = [...books].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const offers = books.filter((b) => b.discount_percent > 0).sort((a, b) => b.discount_percent - a.discount_percent);

  return (
    <>
      <Hero />
      <div className="container-x -mt-6 relative z-10">
        <div className="rounded-3xl border border-line bg-cream p-3 shadow-card sm:p-4">
          <CategoryBar active="" onSelect={(slug) => navigate(slug ? `/kitoblar?category=${slug}` : '/kitoblar')} />
        </div>
      </div>
      {error ? <ErrorBox message={error} onRetry={reload} /> : (
        <>
          <BookSection title="Tanlangan kitoblar" subtitle="Muharrirlarimiz tavsiya qiladi" books={featured} loading={loading} onQuickView={setQuick} to="/kitoblar" />
          <BookSection title="Eng ko'p sotilganlar" subtitle="O'quvchilar eng ko'p tanlagan kitoblar" books={best} loading={loading} onQuickView={setQuick} to="/kitoblar?sort=popular" />
          <BookSection title="Yangi kelganlar" subtitle="Do'konimizga yaqinda qo'shilgan" books={fresh} loading={loading} onQuickView={setQuick} to="/kitoblar?sort=new" />
          <BookSection id="aksiyalar" title="Maxsus takliflar" subtitle="Chegirmali kitoblar" books={offers} loading={loading} onQuickView={setQuick} to="/kitoblar?sort=cheap" />
        </>
      )}
      <QuickView book={quick} onClose={() => setQuick(null)} />
    </>
  );
}
