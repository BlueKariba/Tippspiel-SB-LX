# Super Bowl LX Watchparty Tippspiel (Fixed Link)

Komplett deploybares Tippspiel fuer die Super Bowl LX Watchparty (8. Februar 2026). **Ein einziger Link** fuer alle Teilnehmer. Jeder Teilnehmer kann **einmal pro Browser** tippen, danach ist der Tippzettel read-only.

## Highlights

- Next.js App Router + TypeScript + Tailwind
- SQLite + Prisma (auto bootstrap auf Vercel)
- Zod Server-Validation
- Tabs: Tippen / Gesamtuebersicht (Live-Refetch)
- Admin-Panel mit CSV-Export & Reset
- Single link: `https://<dein-deploy>.vercel.app/`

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

## Einziger Link fuer alle Teilnehmer

Teile einfach diesen Link:

```
https://<dein-deploy>.vercel.app/
```

Jeder Teilnehmer kann **einmal pro Browser** tippen. Nach Abgabe ist der Tippzettel read-only.

## Admin

- Admin Panel: `https://<dein-deploy>.vercel.app/admin`
- CSV Export
- Reset (Notfall)

## Roster/Depth-Chart Quelle

Die Receiving-Yards-Liste enthaelt einen Patriots-WR aus dem Team-Depth-Chart (Efton Chism III). Quelle:

```
https://media.patriots.1rmg.com/wp-content/uploads/2025/03/14091330/Patriots-at-Tennessee-Titans-Game-Release-10-19-25-1.pdf
```

## Lizenz

MIT
