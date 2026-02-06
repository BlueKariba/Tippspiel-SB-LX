'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { SubmissionPayload } from '../lib/data';
import { EVENT, OPTIONS } from '../lib/data';
import { normalizeName } from '../lib/names';

export type SubmissionWithMeta = SubmissionPayload & {
  id: string;
  createdAt: string;
};

type Props = {
  initialSubmission: SubmissionWithMeta | null;
  initialSubmissions: SubmissionWithMeta[];
};

const EMPTY_FORM: SubmissionPayload = {
  displayName: '',
  winnerPick: OPTIONS.winner[0],
  ouPick: OPTIONS.overUnder[0],
  mvpPick: OPTIONS.mvp[0],
  receivingYardsPick: OPTIONS.receivingYards[0],
  rushingYardsPick: OPTIONS.rushingYards[0],
  badBunnyPick: OPTIONS.badBunny[0],
  patriotsLoveReasonPick: OPTIONS.patriotsReason[0]
};

type TabKey = 'pick' | 'overview';

type Toast = { type: 'success' | 'error'; message: string } | null;

type SortKey = 'newest' | 'name';
type PickKey =
  | 'winnerPick'
  | 'ouPick'
  | 'mvpPick'
  | 'receivingYardsPick'
  | 'rushingYardsPick'
  | 'badBunnyPick'
  | 'patriotsLoveReasonPick';

export default function SubmissionForm({ initialSubmission, initialSubmissions }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>('pick');
  const [form, setForm] = useState<SubmissionPayload>(initialSubmission ?? EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast>(null);
  const [submissions, setSubmissions] = useState<SubmissionWithMeta[]>(initialSubmissions);
  const [readOnly, setReadOnly] = useState(Boolean(initialSubmission));
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortKey>('newest');

  const totalCount = submissions.length;

  const normalizedNames = useMemo(() => {
    return new Set(submissions.map((s) => normalizeName(s.displayName)));
  }, [submissions]);

  const nameNormalized = normalizeName(form.displayName);
  const nameTaken = !readOnly && nameNormalized.length > 0 && normalizedNames.has(nameNormalized);

  const isValid = form.displayName.trim().length >= 2 && !nameTaken;

  const sortedSubmissions = useMemo(() => {
    let list = [...submissions];
    if (search.trim()) {
      const term = search.trim().toLowerCase();
      list = list.filter((item) => item.displayName.toLowerCase().includes(term));
    }
    if (sort === 'name') {
      list.sort((a, b) => a.displayName.localeCompare(b.displayName));
    } else {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return list;
  }, [submissions, search, sort]);

  async function refreshSubmissions() {
    const res = await fetch('/api/submissions', { cache: 'no-store' });
    if (!res.ok) return;
    const data = (await res.json()) as SubmissionWithMeta[];
    setSubmissions(data);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (readOnly || submitting || !isValid) return;
    setSubmitting(true);
    setError(null);

    const res = await fetch('/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });

    if (res.status === 409) {
      const message = await res.text();
      setError(message || 'Bereits abgestimmt.');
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
    setToast({ type: 'success', message: 'Deine Tipps sind gespeichert.' });
    await refreshSubmissions();
    setTab('overview');
    router.refresh();
    setSubmitting(false);
  }

  const disableAll = readOnly || submitting;

  return (
    <div className="space-y-8">
      {toast ? (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm ${
            toast.type === 'success'
              ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
          }`}
        >
          {toast.message}
        </div>
      ) : null}

      <div className="scoreboard animate-fade-up p-6 sm:p-8">
        <div className="stadium-light" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-5">
            <div className="patriots-mark">
              <PatriotsMark />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="pill">{EVENT.event}</span>
                <span className="pill flex items-center gap-2 border-patriots-400/40 bg-patriots-600/40 text-white">
                  <FootballIcon />
                  Gameday Board
                </span>
              </div>
              <h1 className="mt-3 font-display text-4xl tracking-[0.08em] text-white sm:text-5xl">
                {EVENT.title}
              </h1>
              <p className="mt-2 text-sm text-steel-300">{EVENT.teams}</p>
              <p className="text-xs uppercase tracking-[0.3em] text-steel-400">
                O/U {EVENT.overUnder} • {EVENT.date} • einmalige Abgabe
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-patriots-600/80 px-4 py-3 text-right">
            <p className="text-xs uppercase tracking-[0.3em] text-steel-200">Bisher</p>
            <p className="mt-1 text-2xl font-semibold text-white">{totalCount}</p>
            <p className="mt-1 text-xs text-steel-200">Tipps</p>
          </div>
        </div>
      </div>

      <div className="yard-divider" />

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
                value={form.displayName}
                onChange={(event) => setForm({ ...form, displayName: event.target.value })}
                placeholder="Name eingeben"
                disabled={disableAll}
                required
                aria-invalid={nameTaken ? 'true' : 'false'}
              />
              {nameTaken ? (
                <p className="text-xs text-rose-300">Dieser Name ist bereits vergeben.</p>
              ) : null}
            </Field>
            <Field label="Super Bowl Sieger" required>
              <Select
                value={form.winnerPick}
                options={OPTIONS.winner}
                onChange={(value) => setForm({ ...form, winnerPick: value })}
                disabled={disableAll}
              />
            </Field>
            <Field label="Over/Under (45.5)" required helper="Gesamtpunkte beider Teams zusammen">
              <Select
                value={form.ouPick}
                options={OPTIONS.overUnder}
                onChange={(value) => setForm({ ...form, ouPick: value })}
                disabled={disableAll}
              />
            </Field>
            <Field label="Super Bowl MVP" required>
              <Select
                value={form.mvpPick}
                options={OPTIONS.mvp}
                onChange={(value) => setForm({ ...form, mvpPick: value })}
                disabled={disableAll}
              />
            </Field>
            <Field label="Spieler mit den meisten Receiving Yards" required>
              <Select
                value={form.receivingYardsPick}
                options={OPTIONS.receivingYards}
                onChange={(value) => setForm({ ...form, receivingYardsPick: value })}
                disabled={disableAll}
              />
            </Field>
            <Field label="Spieler mit den meisten Rushing Yards" required>
              <Select
                value={form.rushingYardsPick}
                options={OPTIONS.rushingYards}
                onChange={(value) => setForm({ ...form, rushingYardsPick: value })}
                disabled={disableAll}
              />
            </Field>
            <Field label="Beleidigt Bad Bunny in der Halbzeit" required>
              <Select
                value={form.badBunnyPick}
                options={OPTIONS.badBunny}
                onChange={(value) => setForm({ ...form, badBunnyPick: value })}
                disabled={disableAll}
              />
            </Field>
            <Field label="Warum ich die Patriots liebe" required>
              <Select
                value={form.patriotsLoveReasonPick}
                options={OPTIONS.patriotsReason}
                onChange={(value) => setForm({ ...form, patriotsLoveReasonPick: value })}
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
            <button type="submit" className="btn-primary" disabled={disableAll || !isValid}>
              {submitting ? 'Speichern...' : 'Abgeben'}
            </button>
            <button type="button" className="btn-secondary" onClick={() => setTab('overview')}>
              Zur Gesamtübersicht
            </button>
          </div>
        </form>
      ) : (
        <Overview
          submissions={sortedSubmissions}
          onRefresh={refreshSubmissions}
          search={search}
          setSearch={setSearch}
          sort={sort}
          setSort={setSort}
        />
      )}
    </div>
  );
}

function Field({
  label,
  required,
  helper,
  children
}: {
  label: string;
  required?: boolean;
  helper?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm text-steel-300">
      <span className="flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.28em] text-steel-400">
        {label}
        {required ? <span className="text-patriots-400">*</span> : null}
      </span>
      {children}
      {helper ? <span className="text-xs text-steel-500">{helper}</span> : null}
    </label>
  );
}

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

function FootballIcon() {
  return (
    <svg viewBox="0 0 64 32" className="h-4 w-6 text-white" aria-hidden>
      <path
        d="M6 16c0-7 8-12 26-12s26 5 26 12-8 12-26 12S6 23 6 16z"
        fill="currentColor"
        opacity="0.2"
      />
      <path
        d="M10 16c0-5.2 7-9 22-9s22 3.8 22 9-7 9-22 9-22-3.8-22-9z"
        fill="currentColor"
      />
      <path d="M24 16h16" stroke="#0b1f39" strokeWidth="2" strokeLinecap="round" />
      <path d="M30 12v8M34 12v8" stroke="#0b1f39" strokeWidth="2" strokeLinecap="round" />
    </svg>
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

function Overview({
  submissions,
  onRefresh,
  search,
  setSearch,
  sort,
  setSort
}: {
  submissions: SubmissionWithMeta[];
  onRefresh: () => void;
  search: string;
  setSearch: (value: string) => void;
  sort: SortKey;
  setSort: (value: SortKey) => void;
}) {
  const total = submissions.length;
  const counts = useMemo(() => {
    const keys: PickKey[] = [
      'winnerPick',
      'ouPick',
      'mvpPick',
      'receivingYardsPick',
      'rushingYardsPick',
      'badBunnyPick',
      'patriotsLoveReasonPick'
    ];
    const result = {} as Record<PickKey, Map<string, number>>;
    for (const key of keys) {
      result[key] = new Map<string, number>();
    }
    for (const submission of submissions) {
      for (const key of keys) {
        const value = submission[key];
        const map = result[key];
        map.set(value, (map.get(value) ?? 0) + 1);
      }
    }
    return result;
  }, [submissions]);

  const groups: { label: string; key: PickKey; options: string[] }[] = [
    { label: 'Super Bowl Sieger', key: 'winnerPick', options: OPTIONS.winner },
    { label: 'Over/Under', key: 'ouPick', options: OPTIONS.overUnder },
    { label: 'Super Bowl MVP', key: 'mvpPick', options: OPTIONS.mvp },
    { label: 'Most Receiving Yards', key: 'receivingYardsPick', options: OPTIONS.receivingYards },
    { label: 'Most Rushing Yards', key: 'rushingYardsPick', options: OPTIONS.rushingYards },
    { label: 'Bad Bunny beleidigt?', key: 'badBunnyPick', options: OPTIONS.badBunny },
    { label: 'Warum ich die Patriots liebe', key: 'patriotsLoveReasonPick', options: OPTIONS.patriotsReason }
  ];

  return (
    <div className="space-y-4 animate-fade-up animate-fade-delay-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl tracking-[0.08em] text-white">Gesamtübersicht</h2>
          <p className="text-sm text-steel-400">Bisher {submissions.length} Tipps</p>
        </div>
        <button type="button" className="btn-secondary px-5 py-2 text-xs" onClick={onRefresh}>
          Aktualisieren
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          className="field"
          placeholder="Name filtern"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
          className="field max-w-[200px]"
          value={sort}
          onChange={(event) => setSort(event.target.value as SortKey)}
        >
          <option value="newest">Neueste zuerst</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>

      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-2xl tracking-[0.08em] text-white">Vergleichende Prozentwerte</h3>
            <p className="text-sm text-steel-400">Welche Tipps wurden wie oft abgegeben?</p>
          </div>
          <span className="stat-chip">{total} Teilnehmer</span>
        </div>
        <div className="yard-divider" />
        {total === 0 ? (
          <p className="text-sm text-steel-400">Noch keine Daten vorhanden.</p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {groups.map((group) => (
              <div key={group.key} className="rounded-2xl border border-white/10 bg-patriots-600/20 p-4">
                <p className="text-xs uppercase tracking-[0.28em] text-steel-400">{group.label}</p>
                <div className="mt-3 space-y-2">
                  {group.options.map((option) => {
                    const count = counts[group.key]?.get(option) ?? 0;
                    const percent = total > 0 ? Math.round((count / total) * 100) : 0;
                    return (
                      <div key={option} className="flex items-center gap-3 text-xs text-steel-200">
                        <span className="min-w-[160px] flex-1 text-steel-300">{option}</span>
                        <span className="w-10 text-right font-semibold text-white">{percent}%</span>
                        <div className="h-2 flex-1 rounded-full border border-white/10 bg-patriots-900/70">
                          <div
                            className="h-full rounded-full bg-patriots-400"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <span className="w-7 text-right text-steel-400">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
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
                  <p className="text-sm font-semibold text-white">{submission.displayName}</p>
                  <p className="text-xs text-steel-500">
                    {new Date(submission.createdAt).toLocaleString('de-DE', {
                      dateStyle: 'medium',
                      timeStyle: 'short'
                    })}
                  </p>
                </div>
                <span className="stat-chip">{submission.winnerPick}</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-steel-300">
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.25em] text-steel-500">O/U</p>
                  <p>{submission.ouPick}</p>
                </div>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.25em] text-steel-500">MVP</p>
                  <p>{submission.mvpPick}</p>
                </div>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.25em] text-steel-500">RecYds</p>
                  <p>{submission.receivingYardsPick}</p>
                </div>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.25em] text-steel-500">RushYds</p>
                  <p>{submission.rushingYardsPick}</p>
                </div>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.25em] text-steel-500">BadBunny</p>
                  <p>{submission.badBunnyPick}</p>
                </div>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.25em] text-steel-500">Patriots</p>
                  <p>{submission.patriotsLoveReasonPick}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="hidden overflow-auto rounded-3xl border border-white/10 bg-patriots-600/20 md:block">
        <table className="min-w-[1050px] w-full text-left text-xs text-steel-200">
          <thead className="bg-patriots-600/40 text-[0.65rem] uppercase tracking-[0.22em] text-steel-200">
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
                <td className="px-4 py-6 text-center text-sm text-steel-300" colSpan={9}>
                  Noch keine Tipps. Sei die oder der Erste!
                </td>
              </tr>
            ) : (
              submissions.map((submission) => (
                <tr key={submission.id} className="border-t border-white/5">
                  <td className="px-4 py-3 font-semibold text-white">{submission.displayName}</td>
                  <td className="px-4 py-3">{submission.winnerPick}</td>
                  <td className="px-4 py-3">{submission.ouPick}</td>
                  <td className="px-4 py-3">{submission.mvpPick}</td>
                  <td className="px-4 py-3">{submission.receivingYardsPick}</td>
                  <td className="px-4 py-3">{submission.rushingYardsPick}</td>
                  <td className="px-4 py-3">{submission.badBunnyPick}</td>
                  <td className="px-4 py-3 whitespace-normal text-steel-300">{submission.patriotsLoveReasonPick}</td>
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
