const { resolveDeploymentContext } = require("./lib/deployment-context.js");

const deploymentContext = resolveDeploymentContext(process.env);

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Non-secret build authority. Netlify's provider markers need not exist in functions.
  // Next inlines this value; runtime flags cannot turn a hosted build into local review.
  env: { EJ_BUILD_DEPLOYMENT: deploymentContext },
  reactStrictMode: true,
  poweredByHeader: false,
  eslint: { ignoreDuringBuilds: true },
  async redirects() {
    return [{ source: "/philosophy", destination: "/principles", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          {
            key: "Content-Security-Policy",
            value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'",
          },
          ...(deploymentContext !== "public-production"
            ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
            : []),
        ],
      },
      ...[
        "/account",
        "/administration",
        "/client-workspace",
        "/my-library",
        "/editorial-library/:path*",
        "/api/member/:path*",
      ].map((source) => ({
        source,
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      })),
    ];
  },
};

module.exports = nextConfig;
