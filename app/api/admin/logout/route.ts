import { NextResponse } from 'next/server';
import { clearAdminCookie } from '../../../lib/adminAuth';

export const runtime = 'nodejs';

export async function POST() {
  clearAdminCookie();
  return new NextResponse('OK', { status: 200 });
}
