import { cookies } from 'next/headers';
import SubmissionForm from './components/SubmissionForm';
import { ensureDatabase, prisma } from './lib/db';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  await ensureDatabase();

  const cookieStore = cookies();
  const submissionId = cookieStore.get('sb_party_submission_id')?.value;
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
      </div>
    </main>
  );
}

function serializeSubmission(submission: {
  id: string;
  displayName: string;
  winnerPick: string;
  ouPick: string;
  mvpPick: string;
  receivingYardsPick: string;
  rushingYardsPick: string;
  badBunnyPick: string;
  patriotsLoveReasonPick: string;
  createdAt: Date;
}) {
  return {
    id: submission.id,
    displayName: submission.displayName,
    winnerPick: submission.winnerPick,
    ouPick: submission.ouPick,
    mvpPick: submission.mvpPick,
    receivingYardsPick: submission.receivingYardsPick,
    rushingYardsPick: submission.rushingYardsPick,
    badBunnyPick: submission.badBunnyPick,
    patriotsLoveReasonPick: submission.patriotsLoveReasonPick,
    createdAt: submission.createdAt.toISOString()
  };
}
