import Link from 'next/link';
import { cookies } from 'next/headers';
import SubmissionForm from './components/SubmissionForm';
import { ensureDatabase, prisma } from './lib/db';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  await ensureDatabase();

  const cookieStore = cookies();
  const submissionId = cookieStore.get('sb_submission_id')?.value;
  const submission = submissionId
    ? await prisma.submission.findUnique({ where: { id: submissionId } })
    : null;

  const submissions = await prisma.submission.findMany({ orderBy: { createdAt: 'desc' } });

  return (
    <main className="min-h-screen px-6 py-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
        <SubmissionForm
          initialSubmission={submission ? serializeSubmission(submission) : null}
          initialSubmissions={submissions.map(serializeSubmission)}
        />

        <div className="text-center text-xs text-steel-500">
          Admin? <Link href="/admin" className="text-gold-300 hover:text-gold-200">Zum Admin-Panel</Link>
        </div>
      </div>
    </main>
  );
}

function serializeSubmission(submission: {
  id: string;
  name: string;
  winner: string;
  overUnder: string;
  mvp: string;
  receivingYards: string;
  rushingYards: string;
  badBunny: string;
  patriotsReason: string;
  createdAt: Date;
}) {
  return {
    id: submission.id,
    name: submission.name,
    winner: submission.winner,
    overUnder: submission.overUnder,
    mvp: submission.mvp,
    receivingYards: submission.receivingYards,
    rushingYards: submission.rushingYards,
    badBunny: submission.badBunny,
    patriotsReason: submission.patriotsReason,
    createdAt: submission.createdAt.toISOString()
  };
}
