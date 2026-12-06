import { Link } from 'react-router-dom';
import { ArrowRight, Truck, ShieldCheck, Sparkles } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { imageUrl } from '../services/api';

export default function Hero() {
  const { books } = useCatalog();
  const covers = books.filter((b) => b.is_featured).slice(0, 3);
  const maxDiscount = Math.max(0, ...books.map((b) => b.discount_percent));
  return (
    <section className="relative overflow-hidden bg-ink-dark text-cream">
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />
      <div className="absolute -bottom-32 left-10 h-80 w-80 rounded-full bg-accent-light/10 blur-3xl" />
      <div className="container-x relative grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-cream/20 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-accent-light"><Sparkles className="h-3.5 w-3.5" /> Yangi mavsum</span>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] sm:text-5xl lg:text-6xl">Har bir kitob <span className="italic text-accent-light">yangi dunyo</span> ochadi</h1>
          <p className="mt-5 max-w-lg text-base text-cream/75 sm:text-lg">O'zbek va jahon adabiyotining eng sara kitoblari bir joyda. {maxDiscount > 0 && <>Tanlangan kitoblarga <b className="text-cream">{maxDiscount}% gacha</b> chegirma.</>}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/kitoblar" className="btn-primary px-7 py-3.5 text-base">Kitoblarni ko'rish <ArrowRight className="h-4 w-4" /></Link>
            <a href="#aksiyalar" className="btn border border-cream/30 px-7 py-3.5 text-base text-cream hover:bg-cream/10">Aksiyalar</a>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-cream/75">
            <li className="flex items-center gap-2"><Truck className="h-4 w-4 text-accent-light" /> Butun O'zbekiston bo'ylab yetkazish</li>
            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-accent-light" /> Asl nusxa kafolati</li>
          </ul>
        </div>
        <div className="relative hidden h-[420px] lg:block" aria-hidden="true">
          {covers.map((b, i) => (
            <img key={b.id} src={imageUrl(b.cover_url)} alt="" className="absolute w-56 rounded-xl shadow-2xl transition duration-500 hover:z-10 hover:-translate-y-3"
              style={{ left: `${i * 31 + 4}%`, top: `${[40, 0, 60][i]}px`, transform: `rotate(${[-8, 3, 10][i]}deg)`, zIndex: 3 - i }} />
          ))}
        </div>
      </div>
    </section>
  );
}
