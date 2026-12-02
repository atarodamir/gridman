import { PrismaClient } from "@prisma/client";
import path from "path";
import fs from "fs";
import { DB_BUNDLE_B64 } from "./db-bundle";

const TMP_DB_PATH = path.join("/tmp", "sangara-gallery.db");

/**
 * Materialize the embedded db snapshot (base64 of db/custom.db) into a
 * writable location. This guarantees real data on read-only serverless
 * filesystems (e.g. Vercel) even when output file tracing does not
 * include the db file in the bundle.
 */
function writeBundledDb(target: string): boolean {
  try {
    if (fs.existsSync(target)) return true;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, Buffer.from(DB_BUNDLE_B64, "base64"));
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolve a usable SQLite connection URL in every environment:
 *
 * 1. DATABASE_URL set -> use it (relative `file:` paths resolved against
 *    the current working directory).
 * 2. Local / build-time -> `file:<cwd>/db/custom.db`.
 * 3. Serverless (read-only FS, e.g. Vercel runtime) -> materialize the
 *    embedded db snapshot into /tmp and use it from there.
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
  if (cwdWritable && fs.existsSync(localPath)) return `file:${localPath}`;

  if (!fs.existsSync(TMP_DB_PATH)) {
    try {
      if (fs.existsSync(localPath)) fs.copyFileSync(localPath, TMP_DB_PATH);
    } catch {
      // fall through to the embedded bundle below
    }
    writeBundledDb(TMP_DB_PATH);
  }
  return `file:${TMP_DB_PATH}`;
}

process.env.DATABASE_URL = resolveDatabaseUrl();

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
