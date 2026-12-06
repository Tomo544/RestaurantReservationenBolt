import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Clock, Users, CalendarDays, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Restaurant } from '@/lib/types';
import ReservationForm from '@/components/ReservationForm';
import { priceLevelLabel } from '@/lib/format';

type LoadState =
  | { kind: 'loading' }
  | { kind: 'notFound' }
  | { kind: 'error' }
  | { kind: 'ready'; restaurant: Restaurant };

export default function RestaurantDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [state, setState] = useState<LoadState>({ kind: 'loading' });
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setSuccess(false);
    setState({ kind: 'loading' });
    supabase
      .from('restaurants')
      .select('*')
      .eq('slug', slug)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) setState({ kind: 'error' });
        else if (!data) setState({ kind: 'notFound' });
        else setState({ kind: 'ready', restaurant: data });
      });
  }, [slug]);

  if (state.kind === 'loading') {
    return (
      <div className="container-app flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-pine-600" />
      </div>
    );
  }

  if (state.kind === 'error' || state.kind === 'notFound') {
    return (
      <div className="container-app py-24 text-center">
        <h1 className="text-2xl font-semibold text-ink-900">
          {state.kind === 'notFound' ? 'Restaurant nicht gefunden' : 'Etwas ist schiefgelaufen'}
        </h1>
        <p className="mt-2 text-sm text-ink-600">
          {state.kind === 'notFound'
            ? 'Dieses Restaurant existiert leider nicht.'
            : 'Die Seite konnte nicht geladen werden. Bitte versuchen Sie es erneut.'}
        </p>
        <Link to="/" className="btn-secondary mt-6">
          <ArrowLeft className="h-4 w-4" />
          Zur Übersicht
        </Link>
      </div>
    );
  }

  const r = state.restaurant;

  return (
    <main>
      <div className="container-app pt-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-600 transition hover:text-pine-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Alle Restaurants
        </Link>
      </div>

      <div className="container-app mt-6">
        <div className="relative h-64 overflow-hidden rounded-3xl shadow-card sm:h-80">
          <img src={r.image_url} alt={r.name} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900/70 via-ink-900/20 to-transparent" />
          <div className="absolute bottom-0 left-0 flex flex-wrap items-center gap-3 p-6">
            <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ink-800">
              {r.cuisine}
            </span>
            <span className="rounded-full bg-pine-600/95 px-3 py-1 text-xs font-semibold text-white">
              {priceLevelLabel(r.price_level)}
            </span>
          </div>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h1 className="text-3xl font-semibold text-ink-900 sm:text-4xl">{r.name}</h1>
            <div className="mt-4 flex flex-col gap-1.5 text-sm text-ink-600">
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-pine-600" />
                {r.address}, {r.city}
              </span>
            </div>
            <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-ink-700">
              {r.description}
            </p>

            <dl className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { icon: Clock, label: 'Öffnungszeiten', value: '11:30 – 23:00' },
                { icon: Users, label: 'Gruppengrösse', value: 'bis 30 Personen' },
                { icon: CalendarDays, label: 'Reservationen', value: 'täglich möglich' },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="card p-4">
                  <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-400">
                    <Icon className="h-4 w-4 text-pine-600" />
                    {label}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-ink-800">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            {success ? (
              <div className="card flex flex-col items-center gap-3 p-8 text-center">
                <CheckCircle2 className="h-12 w-12 text-pine-600" />
                <h2 className="text-xl font-semibold text-ink-900">Reservation eingegangen</h2>
                <p className="text-sm leading-relaxed text-ink-600">
                  Vielen Dank! Ihre Anfrage wurde übermittelt. Das Restaurant prüft Ihre
                  Reservation und bestätigt sie in Kürze.
                </p>
                <button
                  onClick={() => setSuccess(false)}
                  className="btn-secondary mt-2 w-full"
                >
                  Weitere Reservation machen
                </button>
              </div>
            ) : (
              <ReservationForm
                restaurantId={r.id}
                restaurantName={r.name}
                onSuccess={() => setSuccess(true)}
                onError={() => undefined}
              />
            )}
          </div>
        </div>
      </div>

      <div className="container-app mt-14">
        <div className="rounded-2xl bg-pine-50 p-6 sm:p-8">
          <div className="flex items-start gap-4">
            {success ? <CheckCircle2 className="h-6 w-6 shrink-0 text-pine-600" /> : <Clock className="h-6 w-6 shrink-0 text-pine-600" />}
            <div>
              <h2 className="text-lg font-semibold text-ink-900">So funktioniert es</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-600">
                Sie senden eine unverbindliche Anfrage ab. Das Restaurant sieht diese in seinem
                Dashboard und bestätigt oder lehnt sie ab.{' '}
                {success ? (
                  'Ihre Anfrage ist nun in der Warteschlange des Restaurants.'
                ) : (
                  'Bis zur Bestätigung ist Ihre Reservation unverbindlich.'
                )}
              </p>
            </div>
            {success ? (
              <XCircle className="ml-auto hidden h-5 w-5 shrink-0 text-ink-400 sm:block" />
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}
