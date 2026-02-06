import { NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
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

async function createTokens(count: number) {
  const tokens: string[] = [];
  let attempts = 0;
  const maxAttempts = count * 10;

  while (tokens.length < count && attempts < maxAttempts) {
    attempts += 1;
    const token = randomBytes(6).toString('base64url');
    try {
      await prisma.token.create({ data: { token } });
      tokens.push(token);
    } catch (error) {
      // ignore duplicates
    }
  }

  return tokens;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { password?: string; count?: number } | null;
  const error = requirePassword(body?.password);
  if (error) {
    return new NextResponse(error, { status: 401 });
  }

  await ensureDatabase();

  const count = Math.min(Math.max(body?.count ?? 10, 1), 500);
  const tokens = await createTokens(count);

  if (tokens.length !== count) {
    return new NextResponse('Konnte nicht genügend Tokens erzeugen.', { status: 500 });
  }

  return NextResponse.json({ tokens });
}
