
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next.js 16 rendering model
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,

  // Allow mobile devices on the same Wi-Fi to access dev resources
  allowedDevOrigins: ["192.168.1.51"],

  // Tailwind CSS v4 with Turbopack
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
