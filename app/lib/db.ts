import { PrismaClient } from '@prisma/client';

const fallbackUrl = process.env.NODE_ENV === 'production'
  ? 'file:/tmp/superbowl-watchparty.db'
  : 'file:./dev.db';

if (!process.env.DATABASE_URL || !process.env.DATABASE_URL.startsWith('file:')) {
  process.env.DATABASE_URL = fallbackUrl;
}

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
  // eslint-disable-next-line no-var
  var prismaReady: Promise<void> | undefined;
}

export const prisma = global.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma;
}

export async function ensureDatabase() {
  if (!global.prismaReady) {
    global.prismaReady = (async () => {
      await prisma.$executeRawUnsafe('PRAGMA foreign_keys = ON;');
      await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "Submission" (
          id TEXT PRIMARY KEY NOT NULL,
          nameNormalized TEXT NOT NULL UNIQUE,
          displayName TEXT NOT NULL,
          winnerPick TEXT NOT NULL,
          ouPick TEXT NOT NULL,
          mvpPick TEXT NOT NULL,
          receivingYardsPick TEXT NOT NULL,
          rushingYardsPick TEXT NOT NULL,
          badBunnyPick TEXT NOT NULL,
          patriotsLoveReasonPick TEXT NOT NULL,
          createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
      `);
      await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "DeviceLock" (
          id TEXT PRIMARY KEY NOT NULL,
          submissionId TEXT NOT NULL UNIQUE,
          createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (submissionId) REFERENCES "Submission"(id) ON DELETE CASCADE ON UPDATE CASCADE
        );
      `);
    })();
  }

  return global.prismaReady;
}
