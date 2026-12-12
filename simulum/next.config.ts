import type { NextConfig } from "next";

/** UI locale codes — cookie-based i18n; path prefixes should never 404. */
const LOCALE_PREFIXES = [
  "en",
  "zh",
  "hi",
  "es",
  "fr",
  "ar",
  "bn",
  "pt",
  "ru",
  "id",
  "de",
  "ja",
  "tr",
  "vi",
  "ko",
  "it",
  "th",
  "pl",
  "nl",
  "uk",
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "flagcdn.com" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
    ],
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: false },
      { source: "/home", destination: "/", permanent: false },
      { source: "/source", destination: "/sources", permanent: false },
      { source: "/data-source", destination: "/sources", permanent: false },
      { source: "/data-sources", destination: "/sources", permanent: false },
      { source: "/scan", destination: "/scan-log", permanent: false },
      { source: "/scanlog", destination: "/scan-log", permanent: false },
      { source: "/catalogue", destination: "/evidence", permanent: false },
      { source: "/catalog", destination: "/evidence", permanent: false },
      { source: "/about-us", destination: "/about", permanent: false },
      { source: "/terms-of-use", destination: "/terms", permanent: false },
      { source: "/tos", destination: "/terms", permanent: false },
      { source: "/legal", destination: "/terms", permanent: false },
      ...LOCALE_PREFIXES.flatMap((code) => [
        { source: `/${code}`, destination: "/", permanent: false },
        {
          source: `/${code}/:path*`,
          destination: "/:path*",
          permanent: false,
        },
      ]),
    ];
  },
  webpack: (config) => {
    config.resolve.extensionAlias = {
      ".js": [".ts", ".tsx", ".js"],
    };
    return config;
  },
};

export default nextConfig;
