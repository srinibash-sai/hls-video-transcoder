import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    const apiBaseUrl = (
      process.env.NEXT_PUBLIC_VIDEO_API_URL ?? "http://localhost:8080/api/v1"
    ).replace(/\/+$/, "");

    return [
      {
        source: "/video-api/videos",
        destination: `${apiBaseUrl}/videos`,
      },
      {
        source: "/video-api/videos/:path*",
        destination: `${apiBaseUrl}/videos/:path*`,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
