import { Link } from 'react-router-dom';
import { UtensilsCrossed, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function Navbar() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-cream-50/90 backdrop-blur">
      <div className="container-app flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-pine-600 text-white">
            <UtensilsCrossed className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight text-ink-900">
            Reserveo
          </span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-4">
          <Link
            to="/"
            className="hidden rounded-lg px-3 py-2 text-sm font-medium text-ink-600 transition hover:bg-ink-50 hover:text-ink-900 sm:block"
          >
            Restaurants
          </Link>
          {user ? (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 rounded-xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-ink-700"
            >
              <ShieldCheck className="h-4 w-4" />
              Dashboard
            </Link>
          ) : (
            <Link
              to="/login"
              className="rounded-xl border border-ink-100 bg-white px-4 py-2 text-sm font-semibold text-ink-800 shadow-sm transition hover:border-ink-400 hover:bg-ink-50"
            >
              Admin-Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
