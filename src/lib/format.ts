export function priceLevelLabel(level: number): string {
  return 'CHF'.repeat(Math.max(1, Math.min(3, level)));
}

export function formatReservationDate(date: string): string {
  return new Intl.DateTimeFormat('de-CH', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(`${date}T12:00:00`));
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}
