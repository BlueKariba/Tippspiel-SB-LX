import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';

const COOKIE_NAME = 'sb_party_admin';
const SESSION_TTL_SECONDS = 60 * 60 * 2;
const REQUIRED_PASSWORD = 'TB12';

function getSecret() {
  return REQUIRED_PASSWORD;
}

function sign(value: string) {
  return createHmac('sha256', getSecret()).update(value).digest('hex');
}

export function createAdminSession() {
  const timestamp = Date.now().toString();
  const signature = sign(timestamp);
  return `${timestamp}.${signature}`;
}

export function setAdminCookie(token: string) {
  const secure = process.env.NODE_ENV === 'production';
  cookies().set({
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: SESSION_TTL_SECONDS
  });
}

export function clearAdminCookie() {
  cookies().set({
    name: COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0
  });
}

export function isAdminAuthenticated() {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return false;
  const [timestamp, signature] = token.split('.');
  if (!timestamp || !signature) return false;

  const expected = sign(timestamp);
  try {
    const a = Buffer.from(expected);
    const b = Buffer.from(signature);
    if (a.length !== b.length) return false;
    if (!timingSafeEqual(a, b)) return false;
  } catch {
    return false;
  }

  const ageSeconds = (Date.now() - Number(timestamp)) / 1000;
  return ageSeconds <= SESSION_TTL_SECONDS;
}

export function requireAdmin(password: string | undefined) {
  if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD !== REQUIRED_PASSWORD) {
    return 'ADMIN_PASSWORD muss TB12 sein.';
  }
  if (!password || password !== REQUIRED_PASSWORD) {
    return 'Ungültiges Admin-Passwort.';
  }
  return null;
}
