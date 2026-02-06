import { notFound } from 'next/navigation';
import SubmissionForm from '../../components/SubmissionForm';
import { ensureDatabase, prisma } from '../../lib/db';

export const dynamic = 'force-dynamic';

export default async function TokenPage({ params }: { params: { token: string } }) {
  await ensureDatabase();

  const tokenValue = params.token;
  const token = await prisma.token.findUnique({
    where: { token: tokenValue },
    include: { submission: true }
  });

  if (!token) {
    notFound();
  }

  const submissions = await prisma.submission.findMany({ orderBy: { createdAt: 'desc' } });

  return (
    <main className="min-h-screen px-6 py-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
        <SubmissionForm
          token={tokenValue}
          initialSubmission={token.submission ? serializeSubmission(token.submission) : null}
          initialSubmissions={submissions.map(serializeSubmission)}
        />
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
