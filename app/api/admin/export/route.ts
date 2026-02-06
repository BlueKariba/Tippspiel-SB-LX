import { NextResponse } from 'next/server';
import { ensureDatabase, prisma } from '../../../lib/db';

function requirePassword(password: string | undefined) {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    return 'ADMIN_PASSWORD ist nicht gesetzt.';
  }
  if (!password || password !== adminPassword) {
    return 'Ungültiges Admin-Passwort.';
  }
  return null;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { password?: string } | null;
  const error = requirePassword(body?.password);
  if (error) {
    return new NextResponse(error, { status: 401 });
  }

  await ensureDatabase();
  const submissions = await prisma.submission.findMany({ orderBy: { createdAt: 'asc' } });

  const header = [
    'Name',
    'Sieger',
    'Over/Under',
    'MVP',
    'ReceivingYards',
    'RushingYards',
    'BadBunny',
    'Patriots-Grund',
    'Zeit'
  ];

  const rows = submissions.map((submission) => [
    submission.name,
    submission.winner,
    submission.overUnder,
    submission.mvp,
    submission.receivingYards,
    submission.rushingYards,
    submission.badBunny,
    submission.patriotsReason,
    submission.createdAt.toISOString()
  ]);

  const csv = [header, ...rows]
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="superbowl-tips.csv"'
    }
  });
}
