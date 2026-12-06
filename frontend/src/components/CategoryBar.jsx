import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';

/**
 * One horizontal row: the 5 main categories (scrollable on small screens) + a fixed "Boshqasi" button.
 * The dropdown lives outside the scrolling area so it is never clipped.
 */
export default function CategoryBar({ active, onSelect }) {
  const { categories } = useCatalog();
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  const main = categories.filter((c) => c.is_main).slice(0, 5);
  const others = [...categories.filter((c) => c.is_main).slice(5), ...categories.filter((c) => !c.is_main)];
  const otherActive = others.some((c) => c.slug === active);

  useEffect(() => {
    const close = (e) => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, []);

  const pill = (isActive) =>
    `shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition duration-200 ${
      isActive ? 'border-ink-dark bg-ink-dark text-cream shadow-md' : 'border-line bg-paper text-ink hover:border-accent hover:text-accent'
    }`;

  return (
    <div className="flex items-center gap-2" role="tablist" aria-label="Kategoriyalar">
      <div className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto py-1">
        <button className={pill(!active)} onClick={() => onSelect('')}>Barchasi</button>
        {main.map((c) => (
          <button key={c.id} className={pill(active === c.slug)} onClick={() => onSelect(c.slug)}>{c.name}</button>
        ))}
      </div>
      {others.length > 0 && (
        <div ref={wrap} className="relative shrink-0">
          <button className={`${pill(otherActive)} inline-flex items-center gap-1.5`} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            Boshqasi <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
          </button>
          {open && (
            <div className="absolute right-0 top-full z-40 mt-2 max-h-80 w-60 animate-pop overflow-y-auto rounded-2xl border border-line bg-paper p-2 shadow-lift">
              {others.map((c) => (
                <button
                  key={c.id}
                  onClick={() => { onSelect(c.slug); setOpen(false); }}
                  className={`block w-full rounded-xl px-3 py-2 text-left text-sm font-medium transition ${active === c.slug ? 'bg-accent/10 text-accent' : 'hover:bg-cream'}`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
