import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite"],
  // Keep SQL migrations inside serverless function traces (PGlite fallback path).
  outputFileTracingIncludes: {
    "/api/**/*": ["./migrations/**/*"],
  },
  // Avoid sticky mobile Safari shells keeping an old Home gratitude expand preview.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-cache, no-store, max-age=0, must-revalidate" },
        ],
      },
    ];
  },
  // identity.ts imports ./identity.dev.js; resolve to the .ts sibling locally.
  turbopack: {
    resolveAlias: {
      "./identity.dev.js": "./identity.dev.ts",
    },
  },
  webpack: (config) => {
    config.resolve.extensionAlias = {
      ...(config.resolve.extensionAlias ?? {}),
      ".js": [".ts", ".tsx", ".js"],
    };
    config.resolve.alias = {
      ...config.resolve.alias,
      [path.resolve(__dirname, "cursor/identity.dev.js")]: path.resolve(
        __dirname,
        "cursor/identity.dev.ts",
      ),
    };
    return config;
  },
};

export default nextConfig;
