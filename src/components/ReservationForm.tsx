import { useState, type FormEvent } from 'react';
import { CalendarDays, Users, Send, User, Mail, Phone, MessageSquare, Clock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { todayIso } from '@/lib/format';

interface ReservationFormProps {
  restaurantId: string;
  restaurantName: string;
  onSuccess: () => void;
  onError?: (message: string) => void;
}

const TIME_SLOTS = [
  '11:30', '12:00', '12:15', '12:30', '13:00', '13:30',
  '17:30', '18:00', '18:30', '19:00', '19:30', '20:00',
  '20:30', '21:00', '21:30',
];

interface FormErrors {
  guest_name?: string;
  guest_email?: string;
  guest_phone?: string;
  guests?: string;
  date?: string;
  time?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+0-9][0-9\s().-]{6,19}$/;

export default function ReservationForm({ restaurantId, restaurantName, onSuccess, onError }: ReservationFormProps) {
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guests, setGuests] = useState('2');
  const [date, setDate] = useState(todayIso());
  const [time, setTime] = useState('19:00');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  function validate(): boolean {
    const next: FormErrors = {};
    if (guestName.trim().length < 2) next.guest_name = 'Bitte Namen angeben (mind. 2 Zeichen).';
    if (!EMAIL_RE.test(guestEmail.trim())) next.guest_email = 'Bitte gültige E-Mail angeben.';
    if (!PHONE_RE.test(guestPhone.trim())) next.guest_phone = 'Bitte gültige Telefonnummer angeben.';
    const n = Number(guests);
    if (!Number.isInteger(n) || n < 1 || n > 30) next.guests = 'Personenzahl: 1–30.';
    if (!date) next.date = 'Bitte Datum wählen.';
    else if (date < todayIso()) next.date = 'Datum darf nicht in der Vergangenheit liegen.';
    if (!time) next.time = 'Bitte Uhrzeit wählen.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);
    if (!validate()) return;

    setSubmitting(true);
    const { error } = await supabase.from('reservations').insert({
      restaurant_id: restaurantId,
      guest_name: guestName.trim(),
      guest_email: guestEmail.trim(),
      guest_phone: guestPhone.trim(),
      guests: Number(guests),
      date,
      time,
      notes: notes.trim() ? notes.trim() : null,
    });
    setSubmitting(false);

    if (error) {
      const msg = 'Ihre Reservation konnte nicht übermittelt werden. Bitte später erneut versuchen.';
      setServerError(msg);
      onError?.(msg);
      return;
    }

    setGuestName('');
    setGuestEmail('');
    setGuestPhone('');
    setGuests('2');
    setDate(todayIso());
    setTime('19:00');
    setNotes('');
    onSuccess();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="card p-6 sm:p-7">
      <h2 className="text-xl font-semibold text-ink-900">Tisch reservieren</h2>
      <p className="mt-1 text-sm text-ink-600">
        Reservationsanfrage an <span className="font-semibold">{restaurantName}</span>
      </p>

      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="guest_name" className="field-label">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" /> Name
            </span>
          </label>
          <input
            id="guest_name"
            className="field-input"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="Vor- und Nachname"
            autoComplete="name"
          />
          {errors.guest_name && <p className="mt-1 text-xs font-medium text-clay-600">{errors.guest_name}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="guest_email" className="field-label">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" /> E-Mail
              </span>
            </label>
            <input
              id="guest_email"
              type="email"
              className="field-input"
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
              placeholder="gast@example.ch"
              autoComplete="email"
            />
            {errors.guest_email && <p className="mt-1 text-xs font-medium text-clay-600">{errors.guest_email}</p>}
          </div>
          <div>
            <label htmlFor="guest_phone" className="field-label">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" /> Telefon
              </span>
            </label>
            <input
              id="guest_phone"
              type="tel"
              className="field-input"
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
              placeholder="+41 79 123 45 67"
              autoComplete="tel"
            />
            {errors.guest_phone && <p className="mt-1 text-xs font-medium text-clay-600">{errors.guest_phone}</p>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="guests" className="field-label">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" /> Personen
              </span>
            </label>
            <select
              id="guests"
              className="field-input"
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
            >
              {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Person' : 'Personen'}
                </option>
              ))}
            </select>
            {errors.guests && <p className="mt-1 text-xs font-medium text-clay-600">{errors.guests}</p>}
          </div>
          <div>
            <label htmlFor="date" className="field-label">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5" /> Datum
              </span>
            </label>
            <input
              id="date"
              type="date"
              min={todayIso()}
              className="field-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            {errors.date && <p className="mt-1 text-xs font-medium text-clay-600">{errors.date}</p>}
          </div>
          <div>
            <label htmlFor="time" className="field-label">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" /> Uhrzeit
              </span>
            </label>
            <select
              id="time"
              className="field-input"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            >
              {TIME_SLOTS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            {errors.time && <p className="mt-1 text-xs font-medium text-clay-600">{errors.time}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="notes" className="field-label">
            <span className="inline-flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5" /> Bemerkungen <span className="font-normal text-ink-400">(optional)</span>
            </span>
          </label>
          <textarea
            id="notes"
            rows={3}
            className="field-input resize-none"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Allergien, Kinderstuhl, Anlass …"
            maxLength={500}
          />
        </div>
      </div>

      {serverError && (
        <div className="mt-4 rounded-xl border border-clay-100 bg-clay-50 px-4 py-3 text-sm text-clay-600">
          {serverError}
        </div>
      )}

      <button type="submit" disabled={submitting} className="btn-primary mt-6 w-full">
        {submitting ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Wird gesendet …
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Reservation anfragen
          </>
        )}
      </button>
      <p className="mt-3 text-center text-xs text-ink-400">
        Unverbindliche Anfrage — das Restaurant bestätigt Ihre Reservation.
      </p>
    </form>
  );
}
