import { redirect } from 'next/navigation';
import { randomBytes } from 'crypto';
import { ensureDatabase, prisma } from '../lib/db';

export const dynamic = 'force-dynamic';

export default async function PlayPage() {
  await ensureDatabase();

  let token: string | null = null;
  let attempts = 0;
  const maxAttempts = 10;

  while (!token && attempts < maxAttempts) {
    attempts += 1;
    const candidate = randomBytes(6).toString('base64url');
    try {
      await prisma.token.create({ data: { token: candidate } });
      token = candidate;
    } catch (error) {
      // ignore collisions and retry
    }
  }

  if (!token) {
    return (
      <main className="min-h-screen px-6 py-16">
        <div className="mx-auto max-w-xl">
          <div className="card text-center">
            <h1 className="font-display text-3xl tracking-[0.08em] text-white">Token nicht erstellt</h1>
            <p className="mt-4 text-sm text-steel-300">
              Bitte lade die Seite neu oder versuche es in ein paar Sekunden erneut.
            </p>
          </div>
        </div>
      </main>
    );
  }

  redirect(`/t/${token}`);
}
