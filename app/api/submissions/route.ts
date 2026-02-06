import { NextResponse } from 'next/server';
import { ensureDatabase, prisma } from '../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  await ensureDatabase();
  const submissions = await prisma.submission.findMany({ orderBy: { createdAt: 'desc' } });

  return NextResponse.json(
    submissions.map((submission) => ({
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
    }))
  );
}
