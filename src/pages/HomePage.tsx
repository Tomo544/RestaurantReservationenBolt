import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, UtensilsCrossed, ArrowRight, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Restaurant } from '@/lib/types';
import { priceLevelLabel } from '@/lib/format';

export default function HomePage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [cuisine, setCuisine] = useState('Alle');

  useEffect(() => {
    supabase
      .from('restaurants')
      .select('*')
      .order('name')
      .then(({ data, error: err }) => {
        if (err) setError('Die Restaurants konnten nicht geladen werden. Bitte Seite neu laden.');
        else setRestaurants(data ?? []);
        setLoading(false);
      });
  }, []);

  const cuisines = ['Alle', ...Array.from(new Set(restaurants.map((r) => r.cuisine))).sort()];

  const filtered = restaurants.filter((r) => {
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.city.toLowerCase().includes(q) ||
      r.cuisine.toLowerCase().includes(q);
    const matchesCuisine = cuisine === 'Alle' || r.cuisine === cuisine;
    return matchesQuery && matchesCuisine;
  });

  return (
    <main>
      <section className="relative overflow-hidden bg-ink-900 text-white">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'url(https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1600)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-900/70 via-ink-900/80 to-ink-900" />
        <div className="container-app relative flex flex-col items-start gap-6 py-20 sm:py-28">
          <span className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-cream-100">
            Schweizer Gastronomie
          </span>
          <h1 className="max-w-2xl text-4xl font-semibold leading-tight sm:text-5xl">
            Den Tisch finden, bevor der Abend beginnt.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-cream-100/90">
            Entdecken Sie ausgewählte Restaurants in der ganzen Schweiz und reservieren Sie
            direkt online — ohne Anruf, ohne Wartezeit, mit sofortiger Bestätigung durch das
            Restaurant.
          </p>
          <a href="#restaurants" className="btn-primary bg-pine-500 hover:bg-pine-600">
            Restaurants entdecken
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </section>

      <section id="restaurants" className="container-app py-14">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-3xl font-semibold text-ink-900">Restaurants</h2>
            <p className="mt-1 text-sm text-ink-600">
              {loading ? 'Wird geladen …' : `${filtered.length} Restaurants in der Schweiz`}
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Name, Ort oder Küche suchen …"
              className="field-input pl-10"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {cuisines.map((c) => (
            <button
              key={c}
              onClick={() => setCuisine(c)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                cuisine === c
                  ? 'border-pine-600 bg-pine-600 text-white'
                  : 'border-ink-100 bg-white text-ink-600 hover:border-pine-500 hover:text-pine-700'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-8 rounded-xl border border-clay-100 bg-clay-50 px-5 py-4 text-sm text-clay-600">
            {error}
          </div>
        )}

        {loading && (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card overflow-hidden">
                <div className="h-44 animate-pulse bg-ink-100" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-2/3 animate-pulse rounded bg-ink-100" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-ink-100" />
                  <div className="h-4 w-full animate-pulse rounded bg-ink-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && !error && (
          <p className="mt-12 text-center text-sm text-ink-400">
            Keine Restaurants gefunden. Passen Sie Suche oder Küchenfilter an.
          </p>
        )}

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => (
            <Link
              key={r.id}
              to={`/restaurant/${r.slug}`}
              className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="relative h-44 overflow-hidden">
                <img
                  src={r.image_url}
                  alt={r.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ink-800 shadow-sm">
                  {r.cuisine}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-2 p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-semibold text-ink-900">{r.name}</h3>
                  <span className="whitespace-nowrap text-xs font-semibold text-amber2-600">
                    {priceLevelLabel(r.price_level)}
                  </span>
                </div>
                <p className="line-clamp-2 text-sm leading-relaxed text-ink-600">
                  {r.short_description}
                </p>
                <div className="mt-auto flex items-center justify-between pt-3 text-sm text-ink-400">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    {r.city}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-pine-600 transition group-hover:gap-2">
                    Reservieren
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-ink-100 bg-white">
        <div className="container-app grid gap-8 py-14 sm:grid-cols-3">
          {[
            {
              icon: UtensilsCrossed,
              title: 'Ausgewählte Küche',
              text: 'Von der Berner Platte bis zur Haute Cuisine am Genfersee — für jeden Anlass das passende Restaurant.',
            },
            {
              icon: Search,
              title: 'In Sekunden reserviert',
              text: 'Datum, Uhrzeit und Personenzahl wählen, Anfrage absenden — fertig. Kein Telefonat nötig.',
            },
            {
              icon: MapPin,
              title: 'Ganz beide',
              text: 'Restaurants in Zürich, Bern, Basel, Genf, Luzern und weiteren Städten der Schweiz.',
            },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex flex-col gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pine-50 text-pine-600">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="text-base font-semibold text-ink-900">{title}</h3>
              <p className="text-sm leading-relaxed text-ink-600">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
