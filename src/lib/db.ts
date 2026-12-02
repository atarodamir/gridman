import { PrismaClient } from "@prisma/client";
import path from "path";
import fs from "fs";

/**
 * Resolve a usable SQLite connection URL in every environment:
 *
 * 1. DATABASE_URL is set -> use it (relative `file:` paths are resolved
 *    against the current working directory so the same value works on
 *    Vercel build & runtime).
 * 2. Local / sandbox -> `file:<cwd>/db/custom.db`.
 * 3. Serverless (e.g. Vercel, read-only filesystem) -> copy the bundled
 *    database into writable `/tmp` once, then use it from there.
 */
function resolveDatabaseUrl(): string {
  const raw = process.env.DATABASE_URL?.trim();
  if (raw) {
    if (raw.startsWith("file:")) {
      const p = raw.slice("file:".length);
      if (p.startsWith("/")) return raw;
      return `file:${path.join(process.cwd(), p)}`;
    }
    return raw;
  }

  const localPath = path.join(process.cwd(), "db", "custom.db");

  let cwdWritable = true;
  try {
    fs.accessSync(process.cwd(), fs.constants.W_OK);
  } catch {
    cwdWritable = false;
  }
  if (cwdWritable) return `file:${localPath}`;

  const tmpPath = path.join("/tmp", "sangara-gallery.db");
  try {
    if (!fs.existsSync(tmpPath) && fs.existsSync(localPath)) {
      fs.copyFileSync(localPath, tmpPath);
    }
  } catch {
    // Prisma will surface a clearer error if the file is truly unavailable
  }
  return `file:${tmpPath}`;
}

process.env.DATABASE_URL = resolveDatabaseUrl();

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
