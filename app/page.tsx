import Link from 'next/link';
import { EVENT } from './lib/data';

function FootballIcon() {
  return (
    <svg viewBox="0 0 64 64" className="h-5 w-5" aria-hidden>
      <path
        d="M10 34c6 12 18 20 29 20 6 0 12-2 15-6 3-4 0-10-6-16-10-10-24-17-33-15-5 1-8 6-5 17z"
        fill="currentColor"
        opacity="0.9"
      />
      <path d="M26 30h12" stroke="#0b1f17" strokeWidth="2" />
      <path d="M30 26v8" stroke="#0b1f17" strokeWidth="2" />
      <path d="M34 26v8" stroke="#0b1f17" strokeWidth="2" />
    </svg>
  );
}

function TrophyIcon() {
  return (
    <svg viewBox="0 0 64 64" className="h-5 w-5" aria-hidden>
      <path d="M20 10h24v8a12 12 0 0 1-24 0v-8z" fill="currentColor" />
      <path d="M26 34h12v10H26z" fill="currentColor" />
      <path d="M20 44h24v6H20z" fill="currentColor" />
      <path d="M44 14h8c0 8-4 14-10 16" stroke="currentColor" strokeWidth="3" fill="none" />
      <path d="M20 14h-8c0 8 4 14 10 16" stroke="currentColor" strokeWidth="3" fill="none" />
    </svg>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen px-6 py-16">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-10">
        <section className="scoreboard animate-fade-up p-6 sm:p-10">
          <div className="stadium-light" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <span className="icon-badge">
                <TrophyIcon />
              </span>
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-gold-300">Super Bowl LX</p>
                <h1 className="mt-1 font-display text-4xl tracking-[0.1em] text-white sm:text-5xl">
                  Watchparty Tippspiel
                </h1>
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-turf-900/70 px-4 py-3 text-right">
              <p className="text-[0.65rem] uppercase tracking-[0.3em] text-steel-400">Kickoff</p>
              <p className="text-sm font-semibold text-white">{EVENT.date}</p>
              <p className="text-xs text-steel-500">{EVENT.teams}</p>
            </div>
          </div>

          <div className="relative z-10 mt-8 grid gap-4 md:grid-cols-[1fr_auto_1fr]">
            <div className="team-card border-patriots-400/30">
              <span className="team-tag">AFC</span>
              <p className="team-name">New England Patriots</p>
              <p className="team-record">Defense-first · Foxborough</p>
            </div>
            <div className="flex items-center justify-center">
              <div className="rounded-full border border-gold-400/30 bg-gold-500/10 px-6 py-2 text-sm font-semibold text-gold-200">
                VS
              </div>
            </div>
            <div className="team-card border-seahawks-400/30">
              <span className="team-tag">NFC</span>
              <p className="team-name">Seattle Seahawks</p>
              <p className="team-record">Speed on offense · Seattle</p>
            </div>
          </div>

          <div className="relative z-10 mt-8 flex flex-wrap items-center gap-4 text-xs uppercase tracking-[0.3em] text-gold-300">
            <div className="stat-chip">Over/Under</div>
            <span className="text-gold-200">{EVENT.overUnder} Total Points</span>
            <div className="stat-chip">Live Board</div>
            <span className="animate-pulse-line text-steel-300">Ready for Kickoff</span>
          </div>

          <form className="relative z-10 mt-8 flex flex-col gap-3 sm:flex-row" action="/t">
            <input name="token" placeholder="Token eingeben" className="field flex-1" required />
            <button type="submit" className="btn-primary">
              Zum Tippschein
            </button>
          </form>
          <div className="relative z-10 mt-4 flex flex-wrap items-center gap-4">
            <Link href="/play" className="btn-secondary">
              Ein Link für alle
            </Link>
            <p className="text-xs text-steel-500">
              Admin?{' '}
              <Link className="text-gold-300 hover:text-gold-200" href="/admin">
                Zum Admin-Panel
              </Link>
            </p>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="card animate-fade-up animate-fade-delay-1">
            <div className="flex items-center gap-3">
              <span className="icon-badge">
                <FootballIcon />
              </span>
              <h2 className="font-display text-2xl tracking-[0.08em] text-white">So funktioniert’s</h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm text-steel-300">
              <li>1. Jeder Teilnehmer bekommt einen persönlichen Token-Link.</li>
              <li>2. Alternativ: ein Link für alle, der automatisch Tokens erzeugt.</li>
              <li>3. Name + 7 Kategorien ausfüllen (jeweils genau 1 Auswahl).</li>
              <li>4. In der Gesamtübersicht siehst du alle Tipps live.</li>
            </ul>
          </div>
          <div className="card animate-fade-up animate-fade-delay-2">
            <h2 className="font-display text-2xl tracking-[0.08em] text-white">Quick Facts</h2>
            <div className="mt-4 grid gap-3 text-sm text-steel-300">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span>Event</span>
                <span className="text-white">{EVENT.name}</span>
              </div>
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span>Teams</span>
                <span className="text-white">NE vs SEA</span>
              </div>
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span>Location</span>
                <span className="text-white">Watchparty</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Status</span>
                <span className="text-gold-300 animate-pulse-line">Ready for Kickoff</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
