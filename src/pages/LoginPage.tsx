import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Lock, LogIn, Mail } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Bitte E-Mail und Passwort eingeben.');
      return;
    }

    setSubmitting(true);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setSubmitting(false);

    if (authError) {
      setError('Anmeldung fehlgeschlagen. Bitte E-Mail und Passwort prüfen.');
      return;
    }
    navigate('/admin', { replace: true });
  }

  return (
    <main className="container-app flex min-h-[70vh] items-center justify-center py-12">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-600 transition hover:text-pine-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Zur Übersicht
        </Link>

        <div className="card mt-4 p-8">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pine-50 text-pine-600">
            <Lock className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-2xl font-semibold text-ink-900">Restaurant-Login</h1>
          <p className="mt-1 text-sm leading-relaxed text-ink-600">
            Verwalten Sie die Reservationen Ihres Restaurants. Jeder Administrator sieht
            ausschliesslich die eigenen Anfragen.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="field-label">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" /> E-Mail
                </span>
              </label>
              <input
                id="login-email"
                type="email"
                className="field-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@restaurant.ch"
                autoComplete="email"
              />
            </div>
            <div>
              <label htmlFor="login-password" className="field-label">
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5" /> Passwort
                </span>
              </label>
              <input
                id="login-password"
                type="password"
                className="field-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-clay-100 bg-clay-50 px-4 py-3 text-sm text-clay-600">
                {error}
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Anmeldung …
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Anmelden
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
