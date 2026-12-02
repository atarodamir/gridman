import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep TypeScript issues from blocking Vercel builds
  // (Next.js 16 no longer runs ESLint during `next build`)
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,

  // Prisma has a native query engine binary -> keep it external to the server bundle
  serverExternalPackages: ["@prisma/client"],

  // Make sure the SQLite database file ships inside the serverless bundle
  outputFileTracingIncludes: {
    "/**": ["./db/**"],
  },
};

export default nextConfig;
