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
  await prisma.submission.deleteMany();
  await prisma.token.deleteMany();

  return new NextResponse('Reset abgeschlossen.', { status: 200 });
}
