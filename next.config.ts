import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vercel handles output automatically; standalone is for self-hosted Docker
  // output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "**" }],
    minimumCacheTTL: 3600,
  },
  // Allow cross-origin dev requests in sandbox preview
  allowedDevOrigins: ["*"],
};

export default nextConfig;
