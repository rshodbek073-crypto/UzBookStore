import { useEffect } from 'react';
import { Star, X, SearchX, Loader2 } from 'lucide-react';

export function Rating({ value, size = 'h-4 w-4', showValue = true }) {
  const full = Math.round(Number(value) * 2) / 2;
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Reyting ${value} / 5`}>
      <Star className={`${size} fill-amber-400 text-amber-400`} />
      {showValue && <span className="text-xs font-semibold text-ink-soft">{Number(full).toFixed(1)}</span>}
    </span>
  );
}

export function Spinner({ className = 'h-5 w-5' }) {
  return <Loader2 className={`${className} animate-spin`} />;
}

export function EmptyState({ icon: Icon = SearchX, title, text, action }) {
  return (
    <div className="mx-auto flex max-w-md animate-fade-up flex-col items-center px-4 py-16 text-center">
      <div className="mb-5 grid h-20 w-20 place-items-center rounded-full bg-accent/10 text-accent"><Icon className="h-9 w-9" /></div>
      <h3 className="text-2xl font-bold">{title}</h3>
      {text && <p className="mt-2 text-ink-soft">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function BookCardSkeleton() {
  return (
    <div className="rounded-2xl border border-line bg-paper p-3">
      <div className="skeleton aspect-[2/3] rounded-xl" />
      <div className="skeleton mt-4 h-4 w-3/4 rounded" />
      <div className="skeleton mt-2 h-3 w-1/2 rounded" />
      <div className="skeleton mt-4 h-9 w-full rounded-full" />
    </div>
  );
}

export function Modal({ open, onClose, children, wide = false, label }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={label}>
      <div className="absolute inset-0 animate-fade-in bg-ink-dark/50 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative max-h-[92vh] w-full animate-pop overflow-y-auto rounded-t-3xl bg-cream shadow-lift sm:rounded-3xl ${wide ? 'sm:max-w-4xl' : 'sm:max-w-lg'}`}>
        <button onClick={onClose} aria-label="Yopish" className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full bg-paper text-ink shadow hover:text-accent"><X className="h-5 w-5" /></button>
        {children}
      </div>
    </div>
  );
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div className="mx-auto my-10 max-w-md rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
      <p className="font-semibold text-red-700">{message}</p>
      {onRetry && <button onClick={onRetry} className="btn-primary mt-4">Qayta urinish</button>}
    </div>
  );
}
