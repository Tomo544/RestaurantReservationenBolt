import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Loader2,
  LogOut,
  MapPin,
  UtensilsCrossed,
  Clock3,
  CheckCircle2,
  XCircle,
  Inbox,
  Trash2,
  Check,
  X,
  CalendarDays,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Reservation, ReservationStatus, Restaurant } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { formatReservationDate } from '@/lib/format';

type Filter = 'all' | ReservationStatus;

interface Stats {
  pending: number;
  confirmed: number;
  declined: number;
  total: number;
}

export default function AdminDashboardPage() {
  const { user, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [restaurantLoaded, setRestaurantLoaded] = useState(false);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [reservationsLoaded, setReservationsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Reservation | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    supabase
      .from('restaurants')
      .select('*')
      .eq('owner_email', user.email)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          setLoadError('Ihr Restaurant konnte nicht geladen werden.');
          setRestaurantLoaded(true);
          return;
        }
        setRestaurant(data ?? null);
        setRestaurantLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  async function loadReservations(restaurantId: string) {
    setReservationsLoaded(false);
    setLoadError(null);
    const { data, error } = await supabase
      .from('reservations')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .order('date', { ascending: true })
      .order('time', { ascending: true });

    if (error) {
      setLoadError('Reservationen konnten nicht geladen werden.');
    } else {
      setReservations(data ?? []);
    }
    setReservationsLoaded(true);
  }

  useEffect(() => {
    if (!restaurant) return;
    loadReservations(restaurant.id);
  }, [restaurant]);

  const stats: Stats = useMemo(
    () => ({
      pending: reservations.filter((r) => r.status === 'pending').length,
      confirmed: reservations.filter((r) => r.status === 'confirmed').length,
      declined: reservations.filter((r) => r.status === 'declined').length,
      total: reservations.length,
    }),
    [reservations],
  );

  const filtered = useMemo(
    () => (filter === 'all' ? reservations : reservations.filter((r) => r.status === filter)),
    [reservations, filter],
  );

  async function updateStatus(reservation: Reservation, status: ReservationStatus) {
    setActionError(null);
    const { data, error } = await supabase
      .from('reservations')
      .update({ status })
      .eq('id', reservation.id)
      .eq('restaurant_id', reservation.restaurant_id)
      .select()
      .maybeSingle();

    if (error || !data) {
      setActionError('Die Reservation konnte nicht aktualisiert werden.');
      return;
    }
    setReservations((prev) => prev.map((r) => (r.id === data.id ? { ...r, ...data } : r)));
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setActionError(null);
    const { error } = await supabase
      .from('reservations')
      .delete()
      .eq('id', deleteTarget.id)
      .eq('restaurant_id', deleteTarget.restaurant_id);

    if (error) {
      setActionError('Die Reservation konnte nicht gelöscht werden.');
    } else {
      setReservations((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setDeleteTarget(null);
    }
    setDeleting(false);
  }

  async function handleSignOut() {
    await signOut();
    navigate('/', { replace: true });
  }

  if (authLoading) {
    return (
      <div className="container-app flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-pine-600" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!restaurantLoaded) {
    return (
      <div className="container-app flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-pine-600" />
      </div>
    );
  }

  if (!restaurant) {
    return (
      <main className="container-app py-24 text-center">
        <h1 className="text-2xl font-semibold text-ink-900">Kein Restaurant verknüpft</h1>
        <p className="mt-2 text-sm text-ink-600">
          Für Ihr Konto ({user.email}) ist kein Restaurant hinterlegt. Bitte wenden Sie sich an
          den Support.
        </p>
        <button onClick={handleSignOut} className="btn-secondary mt-6">
          <LogOut className="h-4 w-4" />
          Abmelden
        </button>
      </main>
    );
  }

  const statCards = [
    { label: 'Ausstehend', value: stats.pending, icon: Clock3, tone: 'text-amber2-600 bg-amber2-50' },
    { label: 'Bestätigt', value: stats.confirmed, icon: CheckCircle2, tone: 'text-pine-600 bg-pine-50' },
    { label: 'Abgelehnt', value: stats.declined, icon: XCircle, tone: 'text-clay-600 bg-clay-50' },
    { label: 'Total', value: stats.total, icon: Inbox, tone: 'text-ink-600 bg-ink-50' },
  ];

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: `Alle (${stats.total})` },
    { key: 'pending', label: `Ausstehend (${stats.pending})` },
    { key: 'confirmed', label: `Bestätigt (${stats.confirmed})` },
    { key: 'declined', label: `Abgelehnt (${stats.declined})` },
  ];

  return (
    <main className="container-app py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-pine-600">
            Admin-Dashboard
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-ink-900">{restaurant.name}</h1>
          <div className="mt-2 flex flex-wrap gap-4 text-sm text-ink-600">
            <span className="inline-flex items-center gap-1.5">
              <UtensilsCrossed className="h-4 w-4 text-pine-600" />
              {restaurant.cuisine}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-pine-600" />
              {restaurant.city}
            </span>
            <span className="inline-flex items-center gap-1.5">
              angemeldet als {user.email}
            </span>
          </div>
        </div>
        <button onClick={handleSignOut} className="btn-secondary shrink-0">
          <LogOut className="h-4 w-4" />
          Abmelden
        </button>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="card flex items-center gap-4 p-5">
            <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">{label}</p>
              <p className="text-2xl font-semibold text-ink-900">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
              filter === f.key
                ? 'border-ink-900 bg-ink-900 text-white'
                : 'border-ink-100 bg-white text-ink-600 hover:border-ink-400'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {actionError && (
        <div className="mt-6 rounded-xl border border-clay-100 bg-clay-50 px-5 py-4 text-sm text-clay-600">
          {actionError}
        </div>
      )}

      {!reservationsLoaded ? (
        <div className="card mt-6 flex items-center justify-center gap-3 p-12 text-sm text-ink-600">
          <Loader2 className="h-5 w-5 animate-spin text-pine-600" />
          Reservationen werden geladen …
        </div>
      ) : filtered.length === 0 ? (
        <div className="card mt-6 p-12 text-center">
          <Inbox className="mx-auto h-10 w-10 text-ink-400" />
          <p className="mt-3 text-sm text-ink-600">
            {filter === 'all'
              ? 'Noch keine Reservationen vorhanden. Sobald Gäste online anfragen, erscheinen sie hier.'
              : 'Keine Reservationen in dieser Kategorie.'}
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {filtered.map((res) => (
            <article key={res.id} className="card p-5 sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-lg font-semibold text-ink-900">{res.guest_name}</h3>
                    <StatusBadge status={res.status} />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-600">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-4 w-4 text-pine-600" />
                      {formatReservationDate(res.date)}, {res.time.slice(0, 5)} Uhr
                    </span>
                    <span>{res.guests} {res.guests === 1 ? 'Person' : 'Personen'}</span>
                    <span>{res.guest_email}</span>
                    <span>{res.guest_phone}</span>
                  </div>
                  {res.notes && (
                    <p className="mt-3 rounded-xl bg-cream-100 px-4 py-2.5 text-sm leading-relaxed text-ink-700">
                      «{res.notes}»
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                  {res.status !== 'confirmed' && (
                    <button
                      onClick={() => updateStatus(res, 'confirmed')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-pine-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-pine-700"
                    >
                      <Check className="h-4 w-4" />
                      Bestätigen
                    </button>
                  )}
                  {res.status !== 'declined' && (
                    <button
                      onClick={() => updateStatus(res, 'declined')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-clay-100 bg-clay-50 px-4 py-2 text-sm font-semibold text-clay-600 transition hover:bg-clay-100"
                    >
                      <X className="h-4 w-4" />
                      Ablehnen
                    </button>
                  )}
                  <button
                    onClick={() => setDeleteTarget(res)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-ink-100 bg-white px-4 py-2 text-sm font-semibold text-ink-600 transition hover:border-clay-500 hover:text-clay-600"
                    aria-label="Reservation löschen"
                  >
                    <Trash2 className="h-4 w-4" />
                    Löschen
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="card w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-ink-900">Reservation löschen?</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              Die Reservation von{' '}
              <span className="font-semibold">{deleteTarget.guest_name}</span> vom{' '}
              {formatReservationDate(deleteTarget.date)} wird endgültig entfernt. Dieser Schritt
              kann nicht rückgängig gemacht werden.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setDeleteTarget(null)} className="btn-secondary" disabled={deleting}>
                Abbrechen
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-xl bg-clay-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-clay-600 disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Löschen …
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Endgültig löschen
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function StatusBadge({ status }: { status: ReservationStatus }) {
  const map: Record<ReservationStatus, { label: string; className: string }> = {
    pending: { label: 'Ausstehend', className: 'bg-amber2-50 text-amber2-600 border-amber2-100' },
    confirmed: { label: 'Bestätigt', className: 'bg-pine-50 text-pine-700 border-pine-100' },
    declined: { label: 'Abgelehnt', className: 'bg-clay-50 text-clay-600 border-clay-100' },
  };
  const { label, className } = map[status];
  return (
    <span className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${className}`}>
      {label}
    </span>
  );
}
