import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen px-6 py-16">
      <div className="mx-auto max-w-xl">
        <div className="scoreboard p-6 sm:p-8">
          <div className="stadium-light" />
          <div className="relative z-10 text-center">
            <p className="text-xs uppercase tracking-[0.35em] text-silver-300">Timeout</p>
            <h1 className="mt-2 font-display text-3xl tracking-[0.08em] text-white">Seite nicht gefunden</h1>
            <p className="mt-4 text-sm text-silver-200">
              Diese Seite existiert nicht. Zurück zur Startseite.
            </p>
            <Link href="/" className="btn-primary mt-6 inline-flex">
              Zur Startseite
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
