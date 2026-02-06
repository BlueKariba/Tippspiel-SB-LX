'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });

    if (!res.ok) {
      setError(await res.text());
      setLoading(false);
      return;
    }

    router.refresh();
  }

  return (
    <main className="min-h-screen px-6 py-16">
      <div className="mx-auto max-w-xl">
        <div className="scoreboard p-6 sm:p-8">
          <div className="stadium-light" />
          <div className="relative z-10">
            <p className="text-xs uppercase tracking-[0.35em] text-patriots-400">Admin Login</p>
            <h1 className="mt-2 font-display text-3xl tracking-[0.08em] text-white">Tobis Superbowl Tippspiel</h1>
            <p className="mt-3 text-sm text-steel-300">Bitte Admin-Passwort eingeben (TB12).</p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <input
                type="password"
                className="field"
                placeholder="Admin Passwort"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              {error ? (
                <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-200">
                  {error}
                </div>
              ) : null}
              <button type="submit" className="btn-primary w-full" disabled={loading}>
                {loading ? 'Prüfe...' : 'Einloggen'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
