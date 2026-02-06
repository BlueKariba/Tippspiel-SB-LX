# Super Bowl LX Watchparty Tippspiel (Vercel ready)

Komplett deploybares Tippspiel fuer die Super Bowl LX Watchparty (8. Februar 2026). Jeder Teilnehmer nutzt einen individuellen Token-Link und kann genau eine Abgabe machen. Danach ist der Tippzettel read-only.

## Highlights

- Next.js App Router + TypeScript + Tailwind
- SQLite + Prisma (auto bootstrap auf Vercel)
- Zod Server-Validation
- Tabs: Tippen / Gesamtuebersicht (Live-Refetch)
- Admin-Panel mit Token-Generator, CSV-Export, Reset
- Single-use Tokens: 409 bei erneutem Submit
- Optional: Ein Link fuer alle (`/play`), der automatisch Tokens erzeugt

## Wichtige Eckdaten (hardcoded)

- Event: Super Bowl LX (8. Februar 2026)
- Teams: New England Patriots vs Seattle Seahawks
- Over/Under Line: 45.5 Total Points

## Lokales Setup

```bash
npm install
npm run dev
```

### Umgebungsvariablen

`.env.example` nach `.env` kopieren und anpassen:

```bash
DATABASE_URL="file:./dev.db"
ADMIN_PASSWORD="change-me"
TOKENS_COUNT=20
```

### Tokens seed

```bash
npm run seed
```

## Vercel Deployment

1. Repo nach GitHub pushen.
2. Vercel Projekt anlegen.
3. Environment Variables setzen:
   - `DATABASE_URL` = `file:/tmp/superbowl-watchparty.db`
   - `ADMIN_PASSWORD` = dein Admin-Passwort
4. Deploy.

**Hinweis:** SQLite auf Vercel liegt in `/tmp` (ephemeral). Fuer eine Watchparty reicht das oft, fuer Persistenz besser eine externe DB.
Das Projekt erstellt die Tabellen automatisch beim ersten Request (kein manuelles `migrate deploy` noetig).

## Ein Link fuer alle (Shared Link)

Statt einzelner Tokens kannst du einfach diesen Link teilen:

```
https://<dein-deploy>.vercel.app/play
```

Der `/play` Link erzeugt automatisch einen frischen Token fuer jeden Besucher und leitet ihn direkt zum Tippschein weiter.

## Admin API

- `POST /api/admin/generate` `{ password, count }`
- `POST /api/admin/export` `{ password }`
- `POST /api/admin/reset` `{ password }`

## Single-Use Tokens

Wenn ein Token bereits genutzt wurde, liefert der Server:

- `409 Token bereits verwendet.`

Die UI wechselt auf read-only und zeigt die gespeicherten Tipps.

## Roster/Depth-Chart Quelle

Die Receiving-Yards-Liste enthaelt einen Patriots-WR aus dem Team-Depth-Chart (Efton Chism III). Quelle:

```
https://media.patriots.1rmg.com/wp-content/uploads/2025/03/14091330/Patriots-at-Tennessee-Titans-Game-Release-10-19-25-1.pdf
```

## Lizenz

MIT
