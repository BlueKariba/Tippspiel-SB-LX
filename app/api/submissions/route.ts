import { NextResponse } from 'next/server';
import { ensureDatabase, prisma } from '../../lib/db';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  await ensureDatabase();
  const submissions = await prisma.submission.findMany({ orderBy: { createdAt: 'desc' } });

  return NextResponse.json(
    submissions.map((submission) => ({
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
    }))
  );
}
