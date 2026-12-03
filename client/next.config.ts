import type { NextConfig } from "next";

// Where the NestJS API lives. On Vercel, set BACKEND_URL to your deployed backend
// (for example https://gatheractive-api.onrender.com, with no trailing slash).
// Locally it falls back to the dev server.
const backendUrl = process.env.BACKEND_URL || "http://localhost:3001";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;