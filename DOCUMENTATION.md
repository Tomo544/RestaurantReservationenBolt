# Reserveo — Restaurantreservationsplattform

Vollständige technische Dokumentation der Anwendung (Stand: Dezember 2026).

Reserveo ist eine Reservationsplattform für Schweizer Gastronomie: Gäste entdecken
Restaurants und senden online Reservationsanfragen; jede Verfügung hat ein eigenes
Administrator-Konto, das ausschliesslich die Anfragen des eigenen Restaurants verwaltet.

---

## 1. Verwendete Technologien

### Frontend

| Technologie | Version | Zweck |
|---|---|---|
| React | 18.3 | UI-Bibliothek (Komponenten, Hooks) |
| TypeScript | 5.5 | Typsicherheit über den gesamten Code |
| Vite | 7.x | Build-Tool und Dev-Server |
| React Router | 6.28 | Seitennavigation (Startseite, Detailseite, Login, Dashboard) |
| Tailwind CSS | 3.4 | Styling (Design-System mit eigenen Farbpaletten in `tailwind.config.js`) |
| Lucide React | 0.446 | Icon-Bibliothek |
| date-fns / Intl API | — | Datumsformatierung (de-CH) |

### Backend

| Technologie | Zweck |
|---|---|
| Supabase (PostgreSQL 15) | Datenbank, gehostet bei Supabase Cloud (AWS, Region siehe Supabase-Dashboard) |
| Supabase Auth | E-Mail/Passwort-Authentifizierung, Sitzungsverwaltung via JWT |
| Row Level Security (RLS) | Zugriffs kontrolle auf Datenbank-Ebene (siehe Abschnitt 6) |
| Supabase Data API (PostgREST) | Automatisch generierte REST-Schnittstelle; das Frontend spricht direkt mit der Datenbank |
| PL/pgSQL-Funktionen | `current_restaurant_id()` als SECURITY DEFINER Helper für RLS-Richtlinien |

Es gibt **keinen eigenen Anwendungsserver**: Das Frontend kommuniziert direkt mit der
Supabase Data API. Autorisierung wird nicht im Client, sondern durch RLS-Richtlinien
in der Datenbank erzwungen — ein manipulierter Client kann keine fremden Daten lesen.

Sämtliche Dienste sind kostenlos nutzbar (Supabase Free Tier, Bolt Hosting).

---

## 2. Dateiübersicht

### Frontend (`src/`)

| Datei | Zweck |
|---|---|
| `src/main.tsx` | React-Einstiegspfad, bindet `App.tsx` ein |
| `src/App.tsx` | Router-Konfiguration: alle Seitenrouten, AuthProvider, Layout (Navbar + Footer) |
| `src/index.css` | Tailwind-Einbindung + zentrale Komponenten-Klassen (`.btn-primary`, `.field-input`, `.card` …) |
| `src/components/Navbar.tsx` | Kopfnavigation, zeigt abhängig vom Login-Zustand «Admin-Login» oder «Dashboard» |
| `src/components/Footer.tsx` | Fusszeile |
| `src/components/ReservationForm.tsx` | Öffentliches Reservationsformular mit vollständiger Client-Validierung (E-Mail, Telefon, Datum, Personenzahl) |
| `src/context/AuthContext.tsx` | Auth-Kontext: aktuelle Sitzung, `onAuthStateChange`-Listener, `signOut` |
| `src/lib/supabase.ts` | Singleton-Client für Supabase (liest die beiden Umgebungsvariablen) |
| `src/lib/types.ts` | TypeScript-Typen: `Restaurant`, `Reservation`, `ReservationStatus` |
| `src/lib/format.ts` | Hilfsfunktionen: Preisstufe (`CHF`-Symbole), Datumsformatierung, heutiges Datum |
| `src/pages/HomePage.tsx` | Öffentliche Übersicht: Hero, Suche, Küchenfilter, Restaurant-Raster (Daten aus DB) |
| `src/pages/RestaurantDetailPage.tsx` | Detailseite pro Restaurant (Route `/restaurant/:slug`) mit Reservationsformular und Erfolgsmeldung |
| `src/pages/LoginPage.tsx` | Admin-Login (`/login`) via `signInWithPassword` |
| `src/pages/AdminDashboardPage.tsx` | Geschütztes Dashboard (`/admin`): Kennzahlen, Statusfilter, bestätigen/ablehnen/löschen, Lösch-Dialog, Abmelden |

### Backend / Datenbank (`supabase/migrations/`)

Migrations werden versionsiert in Git geführt und über das Supabase-MCP-Tool angewendet.
Die Reihenfolge entspricht dem Zeitstempel im Dateinamen:

| Migration | Inhalt |
|---|---|
| `20261206165235_create_restaurants_and_reservations.sql` | Tabellen `restaurants` und `reservations`, CHECK-Constraints, Indizes, erste RLS-Richtlinien (öffentlicher Katalog-Lesezugriff, öffentlicher Reservations-Insert) |
| `20261206165248_owner_scoped_reservation_rls.sql` | Owner-spezifische RLS: SECURITY DEFINER Funktion `current_restaurant_id()`; SELECT/UPDATE/DELETE-Richtlinien, die jede Reservation auf das eigene Restaurant beschränken; UPDATE nur auf die Spalte `status` |
| `20261206165305_seed_swiss_restaurants.sql` | 10 Schweizer Beispielrestaurants mit fixen UUIDs, Pexels-Bildern und je einer `owner_email` |
| `20261206165532_tighten_grants_least_privilege.sql` | Minimale Privilegien: `anon` darf nur INSERT (spaltenbeschränkt) in `reservations` und SELECT auf `restaurants`; `authenticated` zusätzlich SELECT/UPDATE(status)/DELETE |
| `20261206165552_restrict_helper_function_execute.sql` | `EXECUTE` auf die Helper-Funktion nur für `authenticated` |

### Konfiguration (Projektroot)

| Datei | Zweck |
|---|---|
| `package.json` | Abhängigkeiten und Skripte (`dev`, `build`, `typecheck`, `lint`) |
| `vite.config.ts` | Vite-Konfiguration, `@/`-Pfadalias auf `src/` |
| `tailwind.config.js` | Design-System: Farben (cream/ink/pine/amber/clay), Schatten, Fonts (Fraunces + Inter) |
| `postcss.config.js` | PostCSS/Tailwind-Pipeline |
| `tsconfig*.json` | TypeScript-Konfiguration (App + Node) |
| `index.html` | HTML-Einstieg, Fonts, Meta-Tags |
| `.env` | Umgebungsvariablen (siehe Abschnitt 7) — **gehört nicht in Git** (in `.gitignore`) |

---

## 3. Datenbank

- **System**: PostgreSQL (verwaltet von Supabase)
- **Hosting**: Supabase Cloud (Free Tier), Projekt-Instanz unter
  `https://<projekt-ref>.supabase.co`; die genaue Region ist im Supabase-Dashboard
  ersichtlich. Verbindung über die automatisch bereitgestellte Data API (HTTPS).

### Tabellen und Beziehungen

```
restaurants (1) ────< reservations (N)
```

**`restaurants`** — öffentlicher Restaurantkatalog

| Spalte | Typ | Beschreibung |
|---|---|---|
| `id` | uuid PK | Fixe UUID (auch für Seed-Daten) |
| `slug` | text UNIQUE | URL-Pfad für die Detailseite (`/restaurant/kornhaus-keller-bern`) |
| `name`, `description`, `short_description` | text | Inhalt |
| `cuisine` | text | Küchenart (Filterwert) |
| `city`, `address` | text | Standort |
| `image_url` | text | Foto-URL (Pexels) |
| `price_level` | integer 1–3 | CHF-Preissymbolik |
| `owner_email` | text | E-Mail des zuständigen Admin-Kontos (**Kopplungsfeld zur Authentifizierung**) |
| `created_at` | timestamptz | Erstellungszeit |

**`reservations`** — Reservationsanfragen

| Spalte | Typ | Beschreibung |
|---|---|---|
| `id` | uuid PK | |
| `restaurant_id` | uuid FK → `restaurants.id` | **Beziehung**: viele Reservationen pro Restaurant, `ON DELETE CASCADE` |
| `guest_name`, `guest_email`, `guest_phone` | text | Gästedaten |
| `guests` | integer 1–30 | Personenzahl |
| `date` | date, `time` | time | Wunschtermin |
| `notes` | text nullable | Bemerkungen |
| `status` | text | `pending` (Default) / `confirmed` / `declined`, per CHECK erzwungen |
| `created_at` | timestamptz | |

Indizes: `reservations(restaurant_id)`, `reservations(date)`.
Benutzerkonten liegen in der von Supabase verwalteten Tabelle `auth.users`
(kein eigenes Benutzerschema).

---

## 4. Anmeldung und Authentifizierung

1. **Login**: Die Seite `/login` ruft `supabase.auth.signInWithPassword(email, password)` auf.
   Supabase prüft die Zugangsdaten gegen `auth.users` und liefert ein JWT (Access Token,
   Gültigkeit 1 Stunde) plus Refresh Token zurück.
2. **Sitzungsverwaltung**: Der `AuthContext` speichert die Sitzung, lauscht auf
   `onAuthStateChange` und aktualisiert sich bei Login, Logout und Token-Erneuerung.
   Das SDK erneuert das Token automatisch.
3. **Rollenkopppling**: Es gibt keine eigene Rollentabelle. Ein Konto ist Admin des
   Restaurants, dessen `restaurants.owner_email` der Kontoe-Mail entspricht.
   Diese Prüfung geschieht **in der Datenbank** durch die SECURITY DEFINER Funktion
   `current_restaurant_id()`, die aus dem JWT die E-Mail liest.
4. **Route-Schutz**: `/admin` prüft im Client auf eine vorhandene Sitzung (Weiterleitung
   zu `/login`). Die eigentliche Sicherheit liegt darunter: Selbst ohne Client-Schutz
   liefert die Datenbank einem Angreifer ohne gültige, zum Restaurant passende Sitzung
   keine Reservationen (RLS).
5. **Logout**: `supabase.auth.signOut()` beendet die Sitzung serverseitig und lokal.

### Zugriffsmodell (RLS-Zusammenfassung)

| Rolle | `restaurants` | `reservations` |
|---|---|---|
| `anon` (Gast, ohne Login) | SELECT (Katalog öffentlich) | INSERT (nur Gästespalten, `status` muss `pending` sein); **kein** Lesen |
| `authenticated` (Restaurant-Admin) | SELECT | SELECT/UPDATE(status)/DELETE — ausschliesslich Zeilen des eigenen Restaurants |
| `service_role` (nur serverseitig) | voll | voll |

Der Update-Grant ist auf die Spalte `status` beschränkt: Ein Admin kann Gästedaten
nicht manipulieren, sondern nur bestätigen/ablehnen.

---

## 5. Verbindungsarchitektur (Webseite ↔ Backend)

```
Browser (React SPA, gebaut von Vite, gehostet auf Bolt Hosting)
   │  HTTPS, supabase-js v2
   ▼
Supabase Data API  https://<projekt-ref>.supabase.co
   ├── /rest/v1/...        PostgREST: Tabellenzugriff
   ├── /auth/v1/...        Auth: Login, Token, Logout
   ▼
PostgreSQL (RLS erzwingt Zugriffsrechte pro Zeile)
```

Der Ablauf im Klartext:

1. Besucher öffnet die Seite → React-App wird geladen.
2. Katalog-/Reservationsaufrufe gehen als HTTPS-Requests direkt an Supabase; der
   `anon`-Schlüssel identifiziert dabei nur das **Projekt**, nicht den Benutzer.
3. Beim Admin-Login tauscht der Browser E-Mail/Passwort gegen ein JWT.
4. Jeder spätere Request trägt das JWT; Postgres wertet damit `auth.uid()` /
   `auth.jwt()` in den RLS-Richtlinien aus und entscheidet zeilenweise, was
   zurückgegeben oder verändert wird.

**Was Sie selbst kontrollieren:**

| Bestandteil | Wo verwaltet | Ihre Kontrolle |
|---|---|---|
| Frontend-Code | Dieses Projekt / Git-Repository | Vollständig — Inhalt, Design, Funktionen |
| Datenbankschema & RLS | `supabase/migrations/*.sql` | Vollständig — per Migration änderbar |
| Inhalte (Restaurants) | Tabelle `restaurants` | Über Supabase-Dashboard oder SQL |
| Admin-Konten | Supabase Auth (`auth.users`) | Über Supabase-Dashboard (Authentication → Users) |
| Projekt-Keys | Supabase-Dashboard → Settings → API | Rotierbar; `anon`-Key ist öffentlich gedacht, `service_role` geheim halten |
| Hosting der Webseite | Bolt Hosting (veröffentlichte URL) | Neupublizierung bei jedem Build; alternativ eigener Hoster (z. B. Netlify) |

---

## 6. Umgebungsvariablen (nur Namen)

Die App benötigt zwei Variablen, gesetzt in `.env` (lokal) und in der Hosting-Umgebung:

- `VITE_SUPABASE_URL` — Basis-URL des Supabase-Projekts
- `VITE_SUPABASE_ANON_KEY` — öffentlicher anonymer Projektschlüssel

Beide sind zum Kompilierzeitpunkt erforderlich (Präfix `VITE_` macht sie für Vite
sichtbar). Der `anon`-Key ist bewusst öffentlich — die Sicherheit liefert RLS, nicht
die Geheimhaltung dieses Schlüssels. Der **`service_role`-Key und die
Datenbankverbindungs-URL werden niemals im Frontend verwendet** und dürfen nie in
`.env`-Dateien landen, die committed werden.

---

## 7. Verwaltung von Datenbank-Zugangsdaten und API-Secrets

| Secret | Speicherort |
|---|---|
| `anon`-Key, Projekt-URL | `.env` (lokal, via `.gitignore` ausgeschlossen) und als Umgebungsvariable der Hosting-Umgebung — von Bolt automatisch befüllt |
| `service_role`-Key, DB-Verbindungsstring | Ausschliesslich im Supabase-Dashboard (Settings → API bzw. Database); in dieser Anwendung nirgends im Code referenziert |
| Admin-Passwörter | Als bcrypt-Hash in `auth.users.encrypted_password` (verwaltet durch Supabase Auth) — Klartext-Passwörter existieren nirgends |
| Demo-Zugänge | 10 Konten `admin@<restaurant-slug>.ch`, Demo-Passwort: siehe Projektübergabe; produktiv zu ersetzen |

---

## 8. Code-Ablage und Export

- **Aktuelle Ablage**: Das Projekt lebt in der Bolt-Umgebung; eine Git-Historie existiert
  dort standardmässig nicht, Versionsschnappschüsse liefert Bolts Version History.
- **Export als ZIP**: Projekt öffnen → oben links auf den Projekttitel klicken →
  **Download**. Das ZIP enthält den kompletten Quellcode (ohne `node_modules`);
  lokal mit `npm install` und `npm run dev` startbar (Node.js erforderlich).

---

## 9. Lokale Entwicklung

```bash
npm install        # Abhängigkeiten installieren
npm run dev        # Dev-Server
npm run typecheck  # TypeScript-Prüfung
npm run build      # Produktions-Build nach dist/
```

Voraussetzung: Node.js und eine `.env` mit den beiden Variablen aus Abschnitt 6.

---

## 10. Bekannte Grenzen / nächste Schritte

- Demo-Konten mit geteiltem Passwort — vor produktivem Einsatz eigene Konten anlegen
  und Demo-Konten deaktivieren (Supabase-Dashboard → Authentication).
- Keine E-Mail-Versendung an Gäste (Bestätigungsmail) — wäre über Supabase Edge
  Functions + SMTP ergänzbar.
- Keine Belegungsprüfung: Zwei Anfragen für denselben Tisch/Zeitpunkt sind möglich;
  der Admin entscheidet manuell.
- Keine Selbstregistrierung für Restaurants — neue Restaurants werden über das
  Supabase-Dashboard (Konto + Zeile in `restaurants`) angelegt.
