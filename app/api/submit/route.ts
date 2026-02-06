import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ensureDatabase, prisma } from '../../lib/db';
import { submissionSchema } from '../../lib/validation';

export async function POST(request: Request) {
  await ensureDatabase();

  const cookieStore = cookies();
  const existingId = cookieStore.get('sb_submission_id')?.value;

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

  try {
    const submission = await prisma.submission.create({
      data: parsed.data
    });

    const response = NextResponse.json({
      id: submission.id,
      ...parsed.data,
      createdAt: submission.createdAt.toISOString()
    });

    response.cookies.set({
      name: 'sb_submission_id',
      value: submission.id,
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30
    });

    return response;
  } catch (error) {
    return new NextResponse('Abgabe fehlgeschlagen.', { status: 500 });
  }
}
