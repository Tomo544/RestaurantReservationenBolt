export default function Footer() {
  return (
    <footer className="border-t border-ink-100 bg-white">
      <div className="container-app flex flex-col items-center justify-between gap-2 py-8 text-sm text-ink-400 sm:flex-row">
        <p>© {new Date().getFullYear()} Reserveo — Reservationsplattform für die Schweizer Gastronomie</p>
        <p>Daten gespeichert in einer sicheren Cloud-Datenbank</p>
      </div>
    </footer>
  );
}
