type Entry = { count: number; expiresAt: number };

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 6;

declare global {
  // eslint-disable-next-line no-var
  var rateLimitMap: Map<string, Entry> | undefined;
}

const map = global.rateLimitMap ?? new Map<string, Entry>();
if (!global.rateLimitMap) {
  global.rateLimitMap = map;
}

export function checkRateLimit(key: string) {
  const now = Date.now();
  const entry = map.get(key);

  if (!entry || entry.expiresAt < now) {
    map.set(key, { count: 1, expiresAt: now + WINDOW_MS });
    return { allowed: true, remaining: MAX_PER_WINDOW - 1 };
  }

  if (entry.count >= MAX_PER_WINDOW) {
    return { allowed: false, remaining: 0 };
  }

  entry.count += 1;
  return { allowed: true, remaining: MAX_PER_WINDOW - entry.count };
}
