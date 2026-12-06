import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { useToast } from '../context/ToastContext';
import { EmptyState, Modal, Spinner } from '../components/ui';
import { api, imageUrl, ApiError } from '../services/api';
import { formatUZS, formatPhoneInput, isValidPhone } from '../lib/format';

const FALLBACK_REGIONS = ["Toshkent shahri", 'Toshkent viloyati', 'Andijon viloyati', 'Buxoro viloyati', "Farg'ona viloyati", 'Jizzax viloyati', 'Xorazm viloyati', 'Namangan viloyati', 'Navoiy viloyati', 'Qashqadaryo viloyati', "Qoraqalpog'iston Respublikasi", 'Samarqand viloyati', 'Sirdaryo viloyati', 'Surxondaryo viloyati'];

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      {children}
      {error && <p className="mt-1.5 text-sm text-red-600" role="alert">{error}</p>}
    </div>
  );
}

function validate(f) {
  const e = {};
  if (f.full_name.trim().length < 3) e.full_name = "Ism-familiyani to'liq kiriting";
  if (!isValidPhone(f.phone)) e.phone = "Telefon raqami noto'g'ri. Masalan: +998 90 123 45 67";
  if (!f.region) e.region = 'Viloyatni tanlang';
  if (f.district.trim().length < 2) e.district = 'Tumanni kiriting';
  if (f.address.trim().length < 5) e.address = "To'liq manzilni kiriting (ko'cha, uy)";
  return e;
}

export default function Checkout() {
  const { items, subtotal, savings, clear, count } = useCart();
  const { reload } = useCatalog();
  const toast = useToast();
  const navigate = useNavigate();
  const [regions, setRegions] = useState(FALLBACK_REGIONS);
  const [form, setForm] = useState({ full_name: '', phone: '+998 ', region: '', district: '', address: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [review, setReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const keyRef = useRef(crypto.randomUUID());   // the same key is reused if the customer retries -> no duplicate orders

  useEffect(() => { api.regions().then(setRegions).catch(() => {}); }, []);
  const set = (k) => (e) => {
    const v = k === 'phone' ? formatPhoneInput(e.target.value) : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  if (count === 0 && !busy) {
    return <EmptyState icon={ShoppingBag} title="Savatingiz bo'sh" text="Buyurtma berish uchun avval kitob tanlang." action={<Link to="/kitoblar" className="btn-primary">Kitoblarni ko'rish</Link>} />;
  }

  const next = (e) => {
    e.preventDefault();
    const err = validate(form);
    setErrors(err);
    if (Object.keys(err).length) {
      document.getElementById(Object.keys(err)[0])?.focus();
      return toast.error("Iltimos, belgilangan maydonlarni to'g'rilang");
    }
    setReview(true);
  };

  const confirm = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const order = await api.createOrder({
        idempotency_key: keyRef.current,
        ...form,
        items: items.map((l) => ({ book_id: l.id, quantity: l.qty })),
      });
      const summary = { order_no: order.order_no, total: order.total, created_at: order.created_at, name: form.full_name };
      sessionStorage.setItem('uzbookstore_last_order', JSON.stringify(summary));
      clear();
      reload();   // refresh stock levels
      navigate(`/buyurtma/${order.order_no}`, { replace: true });
    } catch (e) {
      setReview(false);
      if (e instanceof ApiError && e.errors && Object.keys(e.errors).length) {
        setErrors((x) => ({ ...x, ...e.errors }));
      }
      toast.error(e.message);
      if (e.status === 409) reload();
    } finally { setBusy(false); }
  };

  const cls = (k) => `field ${errors[k] ? 'field-error' : ''}`;

  return (
    <div className="container-x py-8 lg:py-12">
      <Link to="/kitoblar" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-accent"><ArrowLeft className="h-4 w-4" /> Xaridni davom ettirish</Link>
      <h1 className="mb-8 text-4xl font-bold">Buyurtmani rasmiylashtirish</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
        <form onSubmit={next} noValidate className="space-y-5 rounded-3xl border border-line bg-paper p-5 shadow-card sm:p-8">
          <h2 className="text-2xl font-bold">Yetkazib berish ma'lumotlari</h2>
          <Field id="full_name" label="Ism va familiya *" error={errors.full_name}><input id="full_name" className={cls('full_name')} value={form.full_name} onChange={set('full_name')} autoComplete="name" placeholder="Masalan: Aziz Karimov" /></Field>
          <Field id="phone" label="Telefon raqami *" error={errors.phone}><input id="phone" type="tel" inputMode="tel" className={cls('phone')} value={form.phone} onChange={set('phone')} autoComplete="tel" placeholder="+998 90 123 45 67" /></Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="region" label="Viloyat *" error={errors.region}>
              <select id="region" className={cls('region')} value={form.region} onChange={set('region')}>
                <option value="">Viloyatni tanlang</option>
                {regions.map((r) => <option key={r}>{r}</option>)}
              </select>
            </Field>
            <Field id="district" label="Tuman *" error={errors.district}><input id="district" className={cls('district')} value={form.district} onChange={set('district')} placeholder="Masalan: Chilonzor tumani" /></Field>
          </div>
          <Field id="address" label="To'liq manzil *" error={errors.address}><textarea id="address" rows={3} className={cls('address')} value={form.address} onChange={set('address')} autoComplete="street-address" placeholder="Ko'cha, uy, xonadon, mo'ljal" /></Field>
          <Field id="notes" label="Qo'shimcha izoh (ixtiyoriy)" error={errors.notes}><textarea id="notes" rows={2} maxLength={500} className="field" value={form.notes} onChange={set('notes')} placeholder="Masalan: kuryer qo'ng'iroq qilsin" /></Field>
          <button type="submit" className="btn-primary w-full py-4 text-base">Buyurtmani tekshirish</button>
          <p className="flex items-center justify-center gap-2 text-xs text-ink-soft"><ShieldCheck className="h-4 w-4" /> To'lov kitobni qabul qilganda amalga oshiriladi</p>
        </form>

        <aside className="h-fit rounded-3xl border border-line bg-paper p-5 shadow-card lg:sticky lg:top-28 sm:p-6">
          <h2 className="text-2xl font-bold">Buyurtmangiz</h2>
          <ul className="mt-4 divide-y divide-line">
            {items.map(({ book, qty }) => (
              <li key={book.id} className="flex gap-3 py-3">
                <img src={imageUrl(book.cover_url)} alt="" className="h-20 w-14 rounded-lg object-cover" />
                <div className="min-w-0 flex-1"><p className="line-clamp-2 font-serif font-bold leading-snug">{book.title}</p><p className="text-xs text-ink-soft">{qty} × {formatUZS(book.final_price)}</p></div>
                <span className="text-sm font-bold">{formatUZS(book.final_price * qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 space-y-2 border-t border-line pt-4 text-sm">
            {savings > 0 && <div className="flex justify-between text-emerald-700"><span>Chegirma</span><span>-{formatUZS(savings)}</span></div>}
            <div className="flex justify-between"><span className="text-ink-soft">Oraliq summa</span><span>{formatUZS(subtotal)}</span></div>
            <div className="flex justify-between text-xl font-bold"><span>Jami</span><span>{formatUZS(subtotal)}</span></div>
          </div>
        </aside>
      </div>

      <Modal open={review} onClose={() => !busy && setReview(false)} label="Buyurtmani tasdiqlash">
        <div className="p-6 sm:p-8">
          <h2 className="pr-10 text-2xl font-bold">Buyurtmani tasdiqlang</h2>
          <dl className="mt-5 space-y-2 text-sm">
            {[['Ism', form.full_name], ['Telefon', form.phone], ['Viloyat', form.region], ['Tuman', form.district], ['Manzil', form.address], form.notes && ['Izoh', form.notes]].filter(Boolean).map(([k, v]) => (
              <div key={k} className="flex gap-3"><dt className="w-20 shrink-0 text-ink-soft">{k}</dt><dd className="font-medium">{v}</dd></div>
            ))}
          </dl>
          <ul className="mt-5 space-y-1.5 rounded-2xl bg-paper p-4 text-sm">
            {items.map(({ book, qty }) => <li key={book.id} className="flex justify-between gap-3"><span className="line-clamp-1">{qty} × {book.title}</span><span className="shrink-0 font-semibold">{formatUZS(book.final_price * qty)}</span></li>)}
            <li className="flex justify-between border-t border-line pt-2 text-base font-bold"><span>Jami</span><span>{formatUZS(subtotal)}</span></li>
          </ul>
          <div className="mt-6 flex gap-3">
            <button className="btn-ghost flex-1" disabled={busy} onClick={() => setReview(false)}>Tahrirlash</button>
            <button className="btn-primary flex-1" disabled={busy} onClick={confirm}>{busy ? <><Spinner className="h-4 w-4" /> Yuborilmoqda...</> : 'Tasdiqlash'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
