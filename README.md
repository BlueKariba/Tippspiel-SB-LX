# Tobis Superbowl Tippspiel

Patriots-Theme Party-Tippspiel fuer den Super Bowl LX (60). **Ein einziger Link fuer alle Teilnehmer** – jeder kann genau **einmal pro Browser** tippen. Danach ist der Tippzettel read-only.

## Features

- Single-Link Einstieg (`/`) – **kein Token-System**
- 7 Pflicht-Kategorien mit jeweils genau 1 Auswahl
- Serverseitige Sperren: Cookie-Lock + eindeutige Namen (case-insensitive)
- Soft Rate-Limit (pro IP / Minute) gegen Spam
- Tabs: **Tippen** / **Gesamtuebersicht** (Live-Refetch)
- Gesamtuebersicht mit Suche + Sortierung
- Admin-Panel mit Login, Excel-Export (.xlsx), CSV-Export, Delete & Reset
- Next.js App Router + TypeScript + Tailwind + Prisma (SQLite)

## Projekt-Titel (UI)

Die App zeigt den Titel **„Tobis Superbowl Tippspiel“** im Hero sowie in den Meta-Tags.

## Screens (UI)

- Patriots-Theme Hero mit Game-Day Board
- Tabs fuer **Tippen** und **Gesamtuebersicht**
- Mobile Cards + Desktop Table
- Admin-Panel mit Export & Reset

## Lokales Setup

```bash
npm install
npm run dev
```

App: http://localhost:3000

### Umgebungsvariablen

`.env.example` nach `.env` kopieren und anpassen:

```bash
DATABASE_URL="file:./dev.db"
ADMIN_PASSWORD="TB12"
```

Optional (falls du Prisma Migrations nutzen willst):

```bash
npx prisma migrate dev --name init
```

## Single-Link Verhalten (Sperren)

- **Device-Lock**: Nach Submit setzt der Server ein HttpOnly Cookie `sb_party_submission_id` (30 Tage). Danach ist die Abgabe gesperrt.
- **Name-Uniqueness**: Namen sind eindeutig (case-insensitive, trim, normalisiert). `Max`, ` max ` und `MAX` gelten als gleich.

Tipp: Wenn mehrere Personen am selben Geraet tippen wollen, nutzt ein neues Inkognito-Fenster oder einen anderen Browser.

## Admin

Admin-Panel: `http://localhost:3000/admin`

- Login nur mit Passwort **TB12** (fest verdrahtet)
- Excel Export (.xlsx)
- CSV Export
- Delete by ID / Name
- Reset (Notfall)

### Excel Export (.xlsx)

- Sheet Name: `Tobis Superbowl Tippspiel`
- Header-Zeile fett, AutoFilter aktiv
- Kompatibel mit Excel / LibreOffice / Google Sheets
- Content-Type: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`

## Tests

```bash
npm run test
```

Playwright Smoke:
- Home oeffnen → Name + Picks → Submit → Overview
- Admin Login → Excel Export

## CI

GitHub Actions Workflow:
- Install
- Playwright browsers
- Lint
- Test
- Build

## Deployment (Vercel)

1. Repo nach GitHub pushen.
2. Vercel Projekt anlegen.
3. Environment Variables setzen:
   - `DATABASE_URL` = `file:/tmp/superbowl-watchparty.db`
   - `ADMIN_PASSWORD` = `TB12`
4. Deploy.

**Hinweis:** SQLite auf Vercel liegt in `/tmp` (ephemeral). Fuer eine Party reicht das oft, fuer Persistenz besser eine externe DB.

## Troubleshooting

- **DATABASE_URL Fehler**: Die URL muss mit `file:` beginnen (z.B. `file:/tmp/superbowl-watchparty.db`).
- **Name schon vergeben**: Name in anderer Schreibweise testen oder Admin-Delete nutzen.
- **Mehrere Tipps am selben Geraet**: Inkognito-Fenster oder anderer Browser.
- **Admin Export geht nicht**: Pruefe ADMIN_PASSWORD und ob du eingeloggt bist.

## Fonts

- **Bebas Neue** (Headlines)
- **Source Sans 3** (Body)

## Sources

- Reuters Super Bowl Coverage (Preview/odds Link ggf. aktualisieren, sobald veroeffentlicht):
  - https://www.reutersconnect.com/item/patriots-seahawks-touch-down-in-california-for-super-bowl/dGFnOnJldXRlcnMuY29tLDIwMjY6bmV3c21sX1ZBMTc1NDAxMDIyMDI2UlAx
- Super Bowl LX Total 45.5 (Odds Update):
  - https://www.covers.com/super-bowl/odds-total-drops-january-29-2026
- Patriots Depth Chart (PDF):
  - https://media.patriots.1rmg.com/wp-content/uploads/2025/03/14091330/Patriots-at-Tennessee-Titans-Game-Release-10-19-25-1.pdf
- Seahawks Roster (Official):
  - https://www.seahawks.com/team/players-roster/
- Seahawks Depth Chart (ESPN):
  - https://www.espn.com/nfl/team/depth/_/name/sea/seattle-seahawks
- Seahawks Depth Chart (Ourlads):
  - https://secure.ourlads.com/nfldepthcharts/depthchart/SEA

## Roster Notes

- Spielerlisten sind wie im Prompt vorgegeben hardcoded. Falls vor dem Spiel noch Roster/Depth-Chart Updates noetig sind, passe `app/lib/data.ts` an und dokumentiere die Quellen hier.

## Lizenz

MIT
