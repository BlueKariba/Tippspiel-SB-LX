import { NextResponse } from 'next/server';
import { ensureDatabase, prisma } from '../../../lib/db';
import { submissionSchema } from '../../../lib/validation';

export async function POST(request: Request, { params }: { params: { token: string } }) {
  await ensureDatabase();

  const tokenValue = params.token;
  const token = await prisma.token.findUnique({
    where: { token: tokenValue },
    include: { submission: true }
  });

  if (!token) {
    return new NextResponse('Token nicht gefunden.', { status: 404 });
  }

  if (token.submission) {
    return new NextResponse('Token bereits verwendet.', { status: 409 });
  }

  const body = await request.json().catch(() => null);
  const parsed = submissionSchema.safeParse(body);

  if (!parsed.success) {
    return new NextResponse('Ungültige Eingaben.', { status: 400 });
  }

  try {
    const submission = await prisma.submission.create({
      data: {
        tokenId: token.id,
        ...parsed.data
      }
    });

    return NextResponse.json({
      id: submission.id,
      ...parsed.data,
      createdAt: submission.createdAt.toISOString()
    });
  } catch (error) {
    return new NextResponse('Abgabe fehlgeschlagen.', { status: 500 });
  }
}
