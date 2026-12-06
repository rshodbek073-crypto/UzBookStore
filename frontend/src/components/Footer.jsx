import { Link } from 'react-router-dom';
import { BookOpen, Phone, Mail, MapPin, Send, Instagram, Facebook } from 'lucide-react';

export default function Footer() {
  return (
    <footer id="aloqa" className="mt-24 bg-ink-dark text-cream/80">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 text-cream">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent"><BookOpen className="h-5 w-5" /></span>
            <span className="font-serif text-2xl font-extrabold">UzBookStore</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">Har bir kitob yangi dunyo ochadi. O'zbekiston bo'ylab tez va ishonchli yetkazib berish.</p>
          <div className="mt-5 flex gap-3">
            {[[Send, 'https://t.me/uzbook_store', 'Telegram'], [Instagram, 'https://instagram.com/', 'Instagram'], [Facebook, 'https://facebook.com/', 'Facebook']].map(([Icon, href, label]) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="grid h-10 w-10 place-items-center rounded-full border border-cream/20 transition hover:border-accent hover:bg-accent hover:text-white"><Icon className="h-4 w-4" /></a>
            ))}
          </div>
        </div>
        <div>
          <h4 className="font-sans text-sm font-bold uppercase tracking-wider text-cream">Sahifalar</h4>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/" className="hover:text-accent-light">Bosh sahifa</Link></li>
            <li><Link to="/kitoblar" className="hover:text-accent-light">Barcha kitoblar</Link></li>
            <li><Link to="/kitoblar?sort=new" className="hover:text-accent-light">Yangi kitoblar</Link></li>
            <li><Link to="/checkout" className="hover:text-accent-light">Buyurtma berish</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-sans text-sm font-bold uppercase tracking-wider text-cream">Aloqa</h4>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-2"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent-light" /> <a href="tel:+998889671218" className="hover:text-accent-light">+998 88 967 12 18</a></li>
            <li className="flex gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent-light" /> <a href="mailto:risodbek@gmail.com" className="hover:text-accent-light">risodbek@gmail.com</a></li>
            <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-light" /> Surxondaryo, O'zbekiston</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10 py-5 text-center text-xs">© {new Date().getFullYear()} UzBookStore. Barcha huquqlar himoyalangan.</div>
    </footer>
  );
}
