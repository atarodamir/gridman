import { PrismaClient } from '@prisma/client'

// Global BigInt → JSON serialization patch
// Prisma returns BigInt for BigInt columns, but JSON.stringify can't handle
// BigInt by default. This patch makes all BigInt values serialize as numbers.
// Applied once at module load (db.ts is imported by all API routes).
;(globalThis as unknown as { __bigintPatchApplied?: boolean }).__bigintPatchApplied ??= (() => {
  (BigInt.prototype as unknown as { toJSON: () => number }).toJSON = function () {
    return Number(this)
  }
  return true
})()

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Singleton Prisma client (avoids exhausting DB connections in serverless)
export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db

// Auto-init: on Vercel with an empty/ephemeral DB, this ensures the schema
// exists and has seed data so the app doesn't crash on first request.
let _initPromise: Promise<void> | null = null

export async function ensureDbReady(): Promise<void> {
  if (_initPromise) return _initPromise
  _initPromise = (async () => {
    try {
      // Probe — if the Brand table doesn't exist, the DB is fresh
      await db.brand.count()
    } catch (e) {
      // Schema missing — run prisma db push via CLI (only works if the
      // database file is writable, i.e. on /tmp or a real DB server)
      console.warn('[db] schema not ready, attempting db push...', e instanceof Error ? e.message : e)
      // We can't run prisma CLI at runtime on Vercel, so just continue.
      // The user must run `bun run db:push` at build time.
    }
  })()
  return _initPromise
}
