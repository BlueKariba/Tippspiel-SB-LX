import { NextResponse } from 'next/server';
import { ensureDatabase, prisma } from '../../../lib/db';
import { isAdminAuthenticated } from '../../../lib/adminAuth';

export const runtime = 'nodejs';

export async function POST() {
  if (!isAdminAuthenticated()) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  await ensureDatabase();
  await prisma.submission.deleteMany();
  await prisma.deviceLock.deleteMany();

  return new NextResponse('Reset abgeschlossen.', { status: 200 });
}
