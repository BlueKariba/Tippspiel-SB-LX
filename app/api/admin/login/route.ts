import { NextResponse } from 'next/server';
import { createAdminSession, requireAdmin, setAdminCookie } from '../../../lib/adminAuth';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { password?: string } | null;
  const error = requireAdmin(body?.password);
  if (error) {
    return new NextResponse(error, { status: 401 });
  }

  const token = createAdminSession();
  setAdminCookie(token);

  return new NextResponse('OK', { status: 200 });
}
