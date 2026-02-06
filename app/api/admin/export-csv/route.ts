import { NextResponse } from 'next/server';
import { ensureDatabase, prisma } from '../../../lib/db';
import { isAdminAuthenticated } from '../../../lib/adminAuth';

export const runtime = 'nodejs';

export async function POST() {
  if (!isAdminAuthenticated()) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  await ensureDatabase();
  const submissions = await prisma.submission.findMany({ orderBy: { createdAt: 'asc' } });

  const header = [
    'Timestamp',
    'Name',
    'Sieger',
    'Over/Under',
    'MVP',
    'Most Receiving Yards',
    'Most Rushing Yards',
    'Bad Bunny beleidigt?',
    'Warum ich die Patriots liebe'
  ];

  const rows = submissions.map((submission) => [
    submission.createdAt.toISOString(),
    submission.displayName,
    submission.winnerPick,
    submission.ouPick,
    submission.mvpPick,
    submission.receivingYardsPick,
    submission.rushingYardsPick,
    submission.badBunnyPick,
    submission.patriotsLoveReasonPick
  ]);

  const csvBody = [header, ...rows]
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
    .join('\r\n');
  const csv = `\ufeff${csvBody}`;

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="tobis-superbowl-tippspiel.csv"'
    }
  });
}
