import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enabled by create-next-app in Next 16: component-level caching with a
  // static shell that streams dynamic content.
  cacheComponents: true,
  partialPrefetching: true,

  poweredByHeader: false,

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  // A strict Content-Security-Policy is added in the hardening milestone, once
  // every third-party origin (email, analytics, 3D assets) is known.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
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
