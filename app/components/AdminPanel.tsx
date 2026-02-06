'use client';

import { useEffect, useMemo, useState } from 'react';

function PatriotsMark() {
  return (
    <svg viewBox="0 0 100 100" className="h-10 w-10 text-white" aria-hidden>
      <circle cx="50" cy="50" r="46" fill="#0b1f39" stroke="#c60c30" strokeWidth="4" />
      <path d="M18 62h64v12H18z" fill="#c60c30" opacity="0.9" />
      <path d="M18 46h64v8H18z" fill="#ffffff" opacity="0.85" />
      <path
        d="M50 18l7 14 15 2-11 10 3 15-14-7-14 7 3-15-11-10 15-2z"
        fill="#ffffff"
      />
    </svg>
  );
}

type Submission = {
  id: string;
  displayName: string;
  nameNormalized: string;
  winnerPick: string;
  ouPick: string;
  mvpPick: string;
  receivingYardsPick: string;
  rushingYardsPick: string;
  badBunnyPick: string;
  patriotsLoveReasonPick: string;
  createdAt: string;
};

type SortKey = 'newest' | 'name';

export default function AdminPanel() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortKey>('newest');
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [baseUrl, setBaseUrl] = useState('');
  const [deleteId, setDeleteId] = useState('');
  const [deleteName, setDeleteName] = useState('');

  useEffect(() => {
    setBaseUrl(window.location.origin);
    void loadSubmissions();
  }, []);

  async function loadSubmissions() {
    const res = await fetch('/api/admin/submissions');
    if (!res.ok) return;
    const data = (await res.json()) as Submission[];
    setSubmissions(data);
  }

  async function exportExcel() {
    setBusy(true);
    setStatus(null);
    const res = await fetch('/api/admin/export', { method: 'POST' });
    if (!res.ok) {
      setStatus(await res.text());
      setBusy(false);
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tobis-superbowl-tippspiel.xlsx';
    link.click();
    URL.revokeObjectURL(url);
    setStatus('Excel exportiert.');
    setBusy(false);
  }

  async function exportCsv() {
    setBusy(true);
    setStatus(null);
    const res = await fetch('/api/admin/export-csv', { method: 'POST' });
    if (!res.ok) {
      setStatus(await res.text());
      setBusy(false);
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tobis-superbowl-tippspiel.csv';
    link.click();
    URL.revokeObjectURL(url);
    setStatus('CSV exportiert.');
    setBusy(false);
  }

  async function resetAll() {
    if (!confirm('Wirklich alle Daten löschen?')) return;
    setBusy(true);
    setStatus(null);
    const res = await fetch('/api/admin/reset', { method: 'POST' });
    setStatus(res.ok ? 'Reset abgeschlossen.' : await res.text());
    await loadSubmissions();
    setBusy(false);
  }

  async function deleteById() {
    if (!deleteId.trim()) return;
    setBusy(true);
    setStatus(null);
    const res = await fetch('/api/admin/submissions', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: deleteId.trim() })
    });
    setStatus(res.ok ? 'Submission gelöscht.' : await res.text());
    setDeleteId('');
    await loadSubmissions();
    setBusy(false);
  }

  async function deleteByName() {
    if (!deleteName.trim()) return;
    setBusy(true);
    setStatus(null);
    const res = await fetch('/api/admin/submissions', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: deleteName.trim() })
    });
    setStatus(res.ok ? 'Submission gelöscht.' : await res.text());
    setDeleteName('');
    await loadSubmissions();
    setBusy(false);
  }

  async function logout() {
    setBusy(true);
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.reload();
  }

  function copySharedLink() {
    if (!baseUrl) return;
    navigator.clipboard.writeText(`${baseUrl}/`);
    setStatus('Shared Link kopiert.');
  }

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    let list = submissions;
    if (term) {
      list = list.filter((s) => s.displayName.toLowerCase().includes(term));
    }
    if (sort === 'name') {
      list = [...list].sort((a, b) => a.displayName.localeCompare(b.displayName));
    } else {
      list = [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return list;
  }, [submissions, search, sort]);

  return (
    <main className="min-h-screen px-6 py-16">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <div className="scoreboard animate-fade-up p-6 sm:p-8">
          <div className="stadium-light" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <span className="patriots-mark">
                <PatriotsMark />
              </span>
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-patriots-400">Admin Control</p>
                <h1 className="mt-1 font-display text-4xl tracking-[0.08em] text-white">
                  Tobis Superbowl Tippspiel
                </h1>
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-patriots-600/80 px-4 py-3 text-right">
              <p className="text-[0.65rem] uppercase tracking-[0.3em] text-steel-200">Status</p>
              <p className="text-sm font-semibold text-white">Admin Mode</p>
              <button
                className="mt-1 text-xs text-patriots-400 hover:text-white"
                type="button"
                onClick={logout}
                disabled={busy}
              >
                Logout
              </button>
            </div>
          </div>
        </div>

        <div className="card animate-fade-up animate-fade-delay-1">
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="btn-primary" onClick={exportExcel} disabled={busy}>
              Excel Export (.xlsx)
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
            <div className="mt-4 rounded-2xl border border-white/10 bg-patriots-600/30 p-4 text-sm text-steel-200">
              {status}
            </div>
          ) : null}
        </div>

        <div className="card animate-fade-up animate-fade-delay-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl tracking-[0.08em] text-white">Shared Link</h2>
              <p className="text-sm text-steel-400">Ein Link fuer alle Teilnehmer.</p>
            </div>
            <button type="button" className="btn-secondary" onClick={copySharedLink}>
              Link kopieren
            </button>
          </div>
          <div className="mt-3 rounded-2xl border border-white/10 bg-patriots-600/30 px-4 py-3 font-mono text-sm text-white">
            {baseUrl ? `${baseUrl}/` : '/'}
          </div>
        </div>

        <div className="card animate-fade-up animate-fade-delay-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl tracking-[0.08em] text-white">Submissions</h2>
              <p className="text-sm text-steel-400">{filtered.length} von {submissions.length} Eintraegen</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                className="field"
                placeholder="Name suchen"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <select
                className="field max-w-[160px]"
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
              >
                <option value="newest">Neueste zuerst</option>
                <option value="name">Name A–Z</option>
              </select>
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-patriots-600/30 p-4">
              <p className="text-xs uppercase tracking-[0.25em] text-steel-400">Delete by ID</p>
              <div className="mt-3 flex gap-2">
                <input
                  className="field"
                  placeholder="Submission ID"
                  value={deleteId}
                  onChange={(event) => setDeleteId(event.target.value)}
                />
                <button className="btn-secondary" type="button" onClick={deleteById} disabled={busy}>
                  Löschen
                </button>
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-patriots-600/30 p-4">
              <p className="text-xs uppercase tracking-[0.25em] text-steel-400">Delete by Name</p>
              <div className="mt-3 flex gap-2">
                <input
                  className="field"
                  placeholder="Name"
                  value={deleteName}
                  onChange={(event) => setDeleteName(event.target.value)}
                />
                <button className="btn-secondary" type="button" onClick={deleteByName} disabled={busy}>
                  Löschen
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 overflow-auto rounded-3xl border border-white/10 bg-patriots-600/20">
            <table className="min-w-[1000px] w-full text-left text-xs text-steel-200">
              <thead className="bg-patriots-600/40 text-[0.65rem] uppercase tracking-[0.22em] text-steel-200">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Sieger</th>
                  <th className="px-4 py-3">O/U</th>
                  <th className="px-4 py-3">MVP</th>
                  <th className="px-4 py-3">RecYds</th>
                  <th className="px-4 py-3">RushYds</th>
                  <th className="px-4 py-3">BadBunny</th>
                  <th className="px-4 py-3">Patriots</th>
                  <th className="px-4 py-3">Zeit</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td className="px-4 py-6 text-center text-sm text-steel-300" colSpan={9}>
                      Keine Eintraege.
                    </td>
                  </tr>
                ) : (
                  filtered.map((submission) => (
                    <tr key={submission.id} className="border-t border-white/5">
                      <td className="px-4 py-3 font-semibold text-white">{submission.displayName}</td>
                      <td className="px-4 py-3">{submission.winnerPick}</td>
                      <td className="px-4 py-3">{submission.ouPick}</td>
                      <td className="px-4 py-3">{submission.mvpPick}</td>
                      <td className="px-4 py-3">{submission.receivingYardsPick}</td>
                      <td className="px-4 py-3">{submission.rushingYardsPick}</td>
                      <td className="px-4 py-3">{submission.badBunnyPick}</td>
                      <td className="px-4 py-3">{submission.patriotsLoveReasonPick}</td>
                      <td className="px-4 py-3 text-steel-400">
                        {new Date(submission.createdAt).toLocaleString('de-DE', {
                          dateStyle: 'medium',
                          timeStyle: 'short'
                        })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
