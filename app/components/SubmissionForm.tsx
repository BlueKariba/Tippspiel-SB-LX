'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { SubmissionPayload } from '../lib/data';
import { EVENT, OPTIONS } from '../lib/data';

export type SubmissionWithMeta = SubmissionPayload & {
  id: string;
  createdAt: string;
};

type Props = {
  token: string;
  initialSubmission: SubmissionWithMeta | null;
  initialSubmissions: SubmissionWithMeta[];
};

const EMPTY_FORM: SubmissionPayload = {
  name: '',
  winner: OPTIONS.winner[0],
  overUnder: OPTIONS.overUnder[0],
  mvp: OPTIONS.mvp[0],
  receivingYards: OPTIONS.receivingYards[0],
  rushingYards: OPTIONS.rushingYards[0],
  badBunny: OPTIONS.badBunny[0],
  patriotsReason: OPTIONS.patriotsReason[0]
};

type TabKey = 'pick' | 'overview';

function ClipboardIcon() {
  return (
    <svg viewBox="0 0 64 64" className="h-4 w-4" aria-hidden>
      <path
        d="M20 12h24v8H20z"
        fill="currentColor"
      />
      <rect x="16" y="18" width="32" height="34" rx="4" ry="4" fill="none" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}

export default function SubmissionForm({ token, initialSubmission, initialSubmissions }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>('pick');
  const [form, setForm] = useState<SubmissionPayload>(initialSubmission ?? EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionWithMeta[]>(initialSubmissions);
  const [readOnly, setReadOnly] = useState(Boolean(initialSubmission));

  const totalCount = submissions.length;

  const sortedSubmissions = useMemo(() => {
    return [...submissions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [submissions]);

  async function refreshSubmissions() {
    const res = await fetch('/api/submissions', { cache: 'no-store' });
    if (!res.ok) return;
    const data = (await res.json()) as SubmissionWithMeta[];
    setSubmissions(data);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (readOnly || submitting) return;
    setSubmitting(true);
    setError(null);

    const payload = { ...form, name: form.name.trim() };

    const res = await fetch(`/t/${token}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.status === 409) {
      setError('Dieser Token wurde bereits genutzt. Die Abgabe ist gesperrt.');
      setReadOnly(true);
      setSubmitting(false);
      await refreshSubmissions();
      setTab('overview');
      router.refresh();
      return;
    }

    if (!res.ok) {
      const message = await res.text();
      setError(message || 'Abgabe fehlgeschlagen.');
      setSubmitting(false);
      return;
    }

    const submission = (await res.json()) as SubmissionWithMeta;
    setReadOnly(true);
    setForm(submission);
    await refreshSubmissions();
    setTab('overview');
    router.refresh();
    setSubmitting(false);
  }

  const disableAll = readOnly || submitting;

  return (
    <div className="space-y-8">
      <div className="scoreboard animate-fade-up p-6 sm:p-8">
        <div className="stadium-light" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div>
            <span className="pill">Kickoff · {EVENT.date}</span>
            <h1 className="mt-3 font-display text-4xl tracking-[0.08em] text-white sm:text-5xl">
              Watchparty Tippspiel
            </h1>
            <p className="mt-2 text-sm text-steel-400">{EVENT.teams}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="stat-chip">Over/Under</span>
              <span className="text-xs uppercase tracking-[0.3em] text-gold-300">
                {EVENT.overUnder} Total Points
              </span>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-turf-900/80 px-4 py-3 text-right">
            <p className="text-xs uppercase tracking-[0.3em] text-steel-400">Dein Token</p>
            <p className="mt-1 font-mono text-sm text-white">{token}</p>
            <p className="mt-2 text-xs text-steel-500">Abgaben: {totalCount}</p>
          </div>
        </div>
        <div className="relative z-10 mt-6 grid gap-4 md:grid-cols-[1fr_auto_1fr]">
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
      </div>

      <div className="flex flex-wrap gap-3 animate-fade-up animate-fade-delay-1">
        <button
          type="button"
          className={`tab ${tab === 'pick' ? 'tab-active' : ''}`}
          onClick={() => setTab('pick')}
        >
          Tippen
        </button>
        <button
          type="button"
          className={`tab ${tab === 'overview' ? 'tab-active' : ''}`}
          onClick={() => setTab('overview')}
        >
          Gesamtübersicht
        </button>
      </div>

      {tab === 'pick' ? (
        <form onSubmit={handleSubmit} className="space-y-6 animate-fade-up animate-fade-delay-2">
          <div className="grid gap-6 lg:grid-cols-2">
            <Field label="Dein Name" required>
              <input
                className="field"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Name eingeben"
                disabled={disableAll}
                required
              />
            </Field>
            <Field label="Super Bowl Sieger" required>
              <Select
                value={form.winner}
                options={OPTIONS.winner}
                onChange={(value) => setForm({ ...form, winner: value })}
                disabled={disableAll}
              />
            </Field>
            <Field label="Over/Under (45.5)" required>
              <Select
                value={form.overUnder}
                options={OPTIONS.overUnder}
                onChange={(value) => setForm({ ...form, overUnder: value })}
                disabled={disableAll}
              />
            </Field>
            <Field label="Super Bowl MVP" required>
              <Select
                value={form.mvp}
                options={OPTIONS.mvp}
                onChange={(value) => setForm({ ...form, mvp: value })}
                disabled={disableAll}
              />
            </Field>
            <Field label="Spieler mit den meisten Receiving Yards" required>
              <Select
                value={form.receivingYards}
                options={OPTIONS.receivingYards}
                onChange={(value) => setForm({ ...form, receivingYards: value })}
                disabled={disableAll}
              />
            </Field>
            <Field label="Spieler mit den meisten Rushing Yards" required>
              <Select
                value={form.rushingYards}
                options={OPTIONS.rushingYards}
                onChange={(value) => setForm({ ...form, rushingYards: value })}
                disabled={disableAll}
              />
            </Field>
            <Field label="Beleidigt Bad Bunny in der Halbzeit" required>
              <Select
                value={form.badBunny}
                options={OPTIONS.badBunny}
                onChange={(value) => setForm({ ...form, badBunny: value })}
                disabled={disableAll}
              />
            </Field>
            <Field label="Warum ich die Patriots liebe" required>
              <Select
                value={form.patriotsReason}
                options={OPTIONS.patriotsReason}
                onChange={(value) => setForm({ ...form, patriotsReason: value })}
                disabled={disableAll}
              />
            </Field>
          </div>

          {error ? (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
              {error}
            </div>
          ) : null}

          {readOnly ? (
            <div className="rounded-2xl border border-emerald-400/40 bg-emerald-400/10 p-4 text-sm text-emerald-200">
              Deine Tipps wurden gespeichert und sind jetzt read-only.
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" className="btn-primary" disabled={disableAll}>
              {submitting ? 'Speichern...' : 'Abgeben'}
            </button>
            <button type="button" className="btn-secondary" onClick={() => setTab('overview')}>
              Zur Übersicht
            </button>
          </div>
        </form>
      ) : (
        <Overview submissions={sortedSubmissions} onRefresh={refreshSubmissions} />
      )}
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-2 text-sm text-steel-300">
      <span className="flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.28em] text-steel-400">
        {label}
        {required ? <span className="text-gold-300">*</span> : null}
      </span>
      {children}
    </label>
  );
}

function Select({
  value,
  options,
  onChange,
  disabled
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <select
      className="field appearance-none"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

function Overview({ submissions, onRefresh }: { submissions: SubmissionWithMeta[]; onRefresh: () => void }) {
  return (
    <div className="space-y-4 animate-fade-up animate-fade-delay-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl tracking-[0.08em] text-white">Gesamtübersicht</h2>
          <p className="text-sm text-steel-400">Live-Liste aller bisherigen Tipps.</p>
        </div>
        <button type="button" className="btn-secondary px-5 py-2 text-xs" onClick={onRefresh}>
          Aktualisieren
        </button>
      </div>

      <div className="md:hidden space-y-3">
        {submissions.length === 0 ? (
          <div className="card p-4 text-center text-sm text-steel-400">
            Noch keine Tipps. Sei die oder der Erste!
          </div>
        ) : (
          submissions.map((submission) => (
            <div key={submission.id} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">{submission.name}</p>
                  <p className="text-xs text-steel-500">
                    {new Date(submission.createdAt).toLocaleString('de-DE', {
                      dateStyle: 'medium',
                      timeStyle: 'short'
                    })}
                  </p>
                </div>
                <span className="stat-chip">{submission.winner}</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-steel-300">
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.25em] text-steel-500">O/U</p>
                  <p>{submission.overUnder}</p>
                </div>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.25em] text-steel-500">MVP</p>
                  <p>{submission.mvp}</p>
                </div>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.25em] text-steel-500">RecYds</p>
                  <p>{submission.receivingYards}</p>
                </div>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.25em] text-steel-500">RushYds</p>
                  <p>{submission.rushingYards}</p>
                </div>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.25em] text-steel-500">BadBunny</p>
                  <p>{submission.badBunny}</p>
                </div>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.25em] text-steel-500">Patriots</p>
                  <p>{submission.patriotsReason}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="hidden overflow-auto rounded-3xl border border-white/10 bg-turf-900/70 md:block">
        <table className="min-w-[1050px] w-full text-left text-xs text-steel-200">
          <thead className="bg-turf-900/90 text-[0.65rem] uppercase tracking-[0.22em] text-steel-400">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Sieger</th>
              <th className="px-4 py-3">O/U</th>
              <th className="px-4 py-3">MVP</th>
              <th className="px-4 py-3">RecYds</th>
              <th className="px-4 py-3">RushYds</th>
              <th className="px-4 py-3">BadBunny</th>
              <th className="px-4 py-3">Patriots-Grund</th>
              <th className="px-4 py-3">Zeit</th>
            </tr>
          </thead>
          <tbody>
            {submissions.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-center text-sm text-steel-400" colSpan={9}>
                  Noch keine Tipps. Sei die oder der Erste!
                </td>
              </tr>
            ) : (
              submissions.map((submission) => (
                <tr key={submission.id} className="border-t border-white/5">
                  <td className="px-4 py-3 font-semibold text-white">{submission.name}</td>
                  <td className="px-4 py-3">{submission.winner}</td>
                  <td className="px-4 py-3">{submission.overUnder}</td>
                  <td className="px-4 py-3">{submission.mvp}</td>
                  <td className="px-4 py-3">{submission.receivingYards}</td>
                  <td className="px-4 py-3">{submission.rushingYards}</td>
                  <td className="px-4 py-3">{submission.badBunny}</td>
                  <td className="px-4 py-3 whitespace-normal text-steel-300">{submission.patriotsReason}</td>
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
  );
}
