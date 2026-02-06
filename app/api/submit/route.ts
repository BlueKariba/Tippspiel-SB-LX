import { NextResponse } from 'next/server';
import { cookies, headers } from 'next/headers';
import { randomUUID } from 'crypto';
import { ensureDatabase, prisma } from '../../lib/db';
import { submissionSchema } from '../../lib/validation';
import { formatDisplayName, normalizeName } from '../../lib/names';
import { checkRateLimit } from '../../lib/rateLimit';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  await ensureDatabase();

  const forwarded = headers().get('x-forwarded-for') ?? 'unknown';
  const ip = forwarded.split(',')[0]?.trim() ?? 'unknown';
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    return new NextResponse('Bitte kurz warten und erneut versuchen.', { status: 429 });
  }

  const cookieStore = cookies();
  const existingId = cookieStore.get('sb_party_submission_id')?.value;

  if (existingId) {
    const existing = await prisma.submission.findUnique({ where: { id: existingId } });
    if (existing) {
      return new NextResponse('Bereits abgestimmt.', { status: 409 });
    }
  }

  const body = await request.json().catch(() => null);
  const parsed = submissionSchema.safeParse(body);

  if (!parsed.success) {
    return new NextResponse('Ungültige Eingaben.', { status: 400 });
  }

  const displayName = formatDisplayName(parsed.data.displayName);
  const nameNormalized = normalizeName(displayName);

  if (nameNormalized.length < 2) {
    return new NextResponse('Name zu kurz.', { status: 400 });
  }

  const existingName = await prisma.submission.findUnique({ where: { nameNormalized } });
  if (existingName) {
    return new NextResponse('Dieser Name ist bereits vergeben.', { status: 409 });
  }

  try {
    const submissionId = randomUUID();
    const lockId = randomUUID();

    const submission = await prisma.submission.create({
      data: {
        id: submissionId,
        nameNormalized,
        displayName,
        winnerPick: parsed.data.winnerPick,
        ouPick: parsed.data.ouPick,
        mvpPick: parsed.data.mvpPick,
        receivingYardsPick: parsed.data.receivingYardsPick,
        rushingYardsPick: parsed.data.rushingYardsPick,
        badBunnyPick: parsed.data.badBunnyPick,
        patriotsLoveReasonPick: parsed.data.patriotsLoveReasonPick
      }
    });

    await prisma.deviceLock.create({
      data: {
        id: lockId,
        submissionId: submission.id
      }
    });

    const response = NextResponse.json({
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
    });

    response.cookies.set({
      name: 'sb_party_submission_id',
      value: submission.id,
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 30
    });

    return response;
  } catch (error: any) {
    if (error?.code === 'P2002') {
      return new NextResponse('Dieser Name ist bereits vergeben.', { status: 409 });
    }
    return new NextResponse('Abgabe fehlgeschlagen.', { status: 500 });
  }
}
