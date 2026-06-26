import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["*.replit.dev", "*.kirk.replit.dev", "*.riker.replit.dev", "*.worf.replit.dev", "*.replit.app"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 3600,
  },
  serverExternalPackages: ["bcryptjs", "@prisma/client", "@prisma/adapter-pg"],
  experimental: {
    serverActions: {
      bodySizeLimit: "500mb",
    },
  },
  turbopack: {
    root: "/home/runner/workspace/reps",
  },
};

export default nextConfig;
