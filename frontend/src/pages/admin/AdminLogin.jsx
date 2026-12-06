import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { BookOpen, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Spinner } from '../../components/ui';

export default function AdminLogin() {
  const { isAuthed, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (isAuthed) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try { await login(email, password); navigate('/admin', { replace: true }); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  return (
    <div className="grid min-h-screen place-items-center bg-cream px-4">
      <form onSubmit={submit} className="w-full max-w-sm animate-pop rounded-3xl border border-line bg-paper p-8 shadow-card">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-accent text-white"><BookOpen className="h-7 w-7" /></div>
        <h1 className="mt-5 text-center text-3xl font-bold">Admin panel</h1>
        <p className="mt-1 text-center text-sm text-ink-soft">UzBookStore boshqaruv paneliga kirish</p>
        <div className="mt-6 space-y-4">
          <div><label htmlFor="email" className="mb-1.5 block text-sm font-semibold">Email</label><input id="email" type="email" required autoComplete="username" className="field" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><label htmlFor="password" className="mb-1.5 block text-sm font-semibold">Parol</label><input id="password" type="password" required autoComplete="current-password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
          <button className="btn-primary w-full py-3" disabled={busy}>{busy ? <Spinner className="h-4 w-4" /> : <Lock className="h-4 w-4" />} Kirish</button>
        </div>
      </form>
    </div>
  );
}
