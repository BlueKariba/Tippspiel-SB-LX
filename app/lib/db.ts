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
        CREATE TABLE IF NOT EXISTS "Token" (
          id TEXT PRIMARY KEY NOT NULL,
          token TEXT NOT NULL UNIQUE,
          createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
      `);
      await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "Submission" (
          id TEXT PRIMARY KEY NOT NULL,
          tokenId TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL,
          winner TEXT NOT NULL,
          overUnder TEXT NOT NULL,
          mvp TEXT NOT NULL,
          receivingYards TEXT NOT NULL,
          rushingYards TEXT NOT NULL,
          badBunny TEXT NOT NULL,
          patriotsReason TEXT NOT NULL,
          createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (tokenId) REFERENCES "Token"(id) ON DELETE RESTRICT ON UPDATE CASCADE
        );
      `);
    })();
  }

  return global.prismaReady;
}
