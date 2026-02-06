'use client';

import { useEffect, useState } from 'react';

function ShieldIcon() {
  return (
    <svg viewBox="0 0 64 64" className="h-5 w-5" aria-hidden>
      <path
        d="M32 8l18 6v16c0 12-8 22-18 26-10-4-18-14-18-26V14l18-6z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function AdminPanel() {
  const [password, setPassword] = useState('');
  const [count, setCount] = useState(10);
  const [tokens, setTokens] = useState<string[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [baseUrl, setBaseUrl] = useState('');

  useEffect(() => {
    setBaseUrl(window.location.origin);
  }, []);

  async function generateTokens() {
    setBusy(true);
    setStatus(null);
    const res = await fetch('/api/admin/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password, count })
    });

    if (!res.ok) {
      setStatus(await res.text());
      setBusy(false);
      return;
    }

    const data = (await res.json()) as { tokens: string[] };
    setTokens(data.tokens);
    setStatus('Tokens generiert.');
    setBusy(false);
  }

  async function resetAll() {
    if (!confirm('Wirklich alle Daten löschen?')) return;
    setBusy(true);
    setStatus(null);
    const res = await fetch('/api/admin/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });

    setStatus(res.ok ? 'Reset abgeschlossen.' : await res.text());
    setTokens([]);
    setBusy(false);
  }

  async function exportCsv() {
    setBusy(true);
    setStatus(null);
    const res = await fetch('/api/admin/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });

    if (!res.ok) {
      setStatus(await res.text());
      setBusy(false);
      return;
    }

    const csv = await res.text();
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'superbowl-tips.csv';
    link.click();
    URL.revokeObjectURL(url);
    setStatus('CSV exportiert.');
    setBusy(false);
  }

  function copyLinks() {
    if (!baseUrl || tokens.length === 0) return;
    navigator.clipboard.writeText(tokens.map((token) => `${baseUrl}/t/${token}`).join('\n'));
    setStatus('Links in die Zwischenablage kopiert.');
  }

  function copySharedLink() {
    if (!baseUrl) return;
    navigator.clipboard.writeText(`${baseUrl}/play`);
    setStatus('Shared Link (/play) kopiert.');
  }

  return (
    <main className="min-h-screen px-6 py-16">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <div className="scoreboard animate-fade-up p-6 sm:p-8">
          <div className="stadium-light" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <span className="icon-badge">
                <ShieldIcon />
              </span>
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-gold-300">Admin Control</p>
                <h1 className="mt-1 font-display text-4xl tracking-[0.08em] text-white">
                  Tippspiel Verwaltung
                </h1>
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-turf-900/70 px-4 py-3 text-right">
              <p className="text-[0.65rem] uppercase tracking-[0.3em] text-steel-400">Status</p>
              <p className="text-sm font-semibold text-white">Admin Mode</p>
              <p className="text-xs text-steel-500">Token + CSV + Reset</p>
            </div>
          </div>
        </div>

        <div className="card animate-fade-up animate-fade-delay-1">
          <p className="text-sm text-steel-400">
            Passwort eingeben, dann Tokens generieren, CSV exportieren oder im Notfall resetten.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm text-steel-300">
              <span className="text-xs uppercase tracking-[0.25em] text-steel-400">Admin Passwort</span>
              <input
                className="field"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm text-steel-300">
              <span className="text-xs uppercase tracking-[0.25em] text-steel-400">Anzahl Tokens</span>
              <input
                className="field"
                type="number"
                min={1}
                max={500}
                value={count}
                onChange={(event) => setCount(Number(event.target.value))}
              />
            </label>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn-primary" onClick={generateTokens} disabled={busy}>
              Tokens generieren
            </button>
            <button type="button" className="btn-secondary" onClick={exportCsv} disabled={busy}>
              CSV Export
            </button>
            <button
              type="button"
              className="btn-secondary border-rose-400/40 text-rose-200 hover:border-rose-300"
              onClick={resetAll}
              disabled={busy}
            >
              Reset (Notfall)
            </button>
          </div>

          {status ? (
            <div className="mt-4 rounded-2xl border border-white/10 bg-turf-900/80 p-4 text-sm text-steel-200">
              {status}
            </div>
          ) : null}
        </div>

        <div className="card animate-fade-up animate-fade-delay-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl tracking-[0.08em] text-white">Shared Link</h2>
              <p className="text-sm text-steel-400">Ein Link fuer alle Teilnehmer (auto Token).</p>
            </div>
            <button type="button" className="btn-secondary" onClick={copySharedLink}>
              /play kopieren
            </button>
          </div>
          <div className="mt-3 rounded-2xl border border-white/10 bg-turf-900/80 px-4 py-3 font-mono text-sm text-white">
            {baseUrl ? `${baseUrl}/play` : '/play'}
          </div>
        </div>

        <div className="card animate-fade-up animate-fade-delay-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl tracking-[0.08em] text-white">Token Links</h2>
              <p className="text-sm text-steel-400">Direkt kopieren und an die Gruppe schicken.</p>
            </div>
            <button type="button" className="btn-secondary" onClick={copyLinks} disabled={tokens.length === 0}>
              Links kopieren
            </button>
          </div>

          {tokens.length === 0 ? (
            <p className="mt-4 text-sm text-steel-400">Noch keine neuen Tokens generiert.</p>
          ) : (
            <ul className="mt-4 space-y-2 text-sm text-white">
              {tokens.map((token) => (
                <li key={token} className="rounded-2xl border border-white/10 bg-turf-900/80 px-4 py-2 font-mono">
                  {baseUrl ? `${baseUrl}/t/${token}` : `/t/${token}`}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
