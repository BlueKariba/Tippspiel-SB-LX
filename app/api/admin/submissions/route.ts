import { NextResponse } from 'next/server';
import { ensureDatabase, prisma } from '../../../lib/db';
import { isAdminAuthenticated } from '../../../lib/adminAuth';
import { normalizeName } from '../../../lib/names';

export const runtime = 'nodejs';

export async function GET() {
  if (!isAdminAuthenticated()) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  await ensureDatabase();
  const submissions = await prisma.submission.findMany({ orderBy: { createdAt: 'desc' } });

  return NextResponse.json(
    submissions.map((submission) => ({
      id: submission.id,
      nameNormalized: submission.nameNormalized,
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

export async function DELETE(request: Request) {
  if (!isAdminAuthenticated()) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { id?: string; name?: string } | null;
  if (!body?.id && !body?.name) {
    return new NextResponse('Bitte ID oder Name angeben.', { status: 400 });
  }

  await ensureDatabase();

  if (body.id) {
    const result = await prisma.submission.deleteMany({ where: { id: body.id } });
    if (result.count === 0) {
      return new NextResponse('Nicht gefunden.', { status: 404 });
    }
    return new NextResponse('OK', { status: 200 });
  }

  const normalized = normalizeName(body.name ?? '');
  if (!normalized) {
    return new NextResponse('Ungültiger Name.', { status: 400 });
  }

  const result = await prisma.submission.deleteMany({ where: { nameNormalized: normalized } });
  if (result.count === 0) {
    return new NextResponse('Nicht gefunden.', { status: 404 });
  }
  return new NextResponse('OK', { status: 200 });
}
