import type { NextConfig } from "next";

const backendUrl = (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || "").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    'platform.opspilot.test',
    '*.opspilot.test',
    '*.sslip.io',
    '3.238.163.144.sslip.io',
    'platform.3.238.163.144.sslip.io',
    'acme.3.238.163.144.sslip.io',
    '*.3.238.163.144.sslip.io',
  ],
  async rewrites() {
    if (!backendUrl) return [];
    return [
      { source: "/api/:path*", destination: `${backendUrl}/api/:path*` },
      { source: "/sanctum/:path*", destination: `${backendUrl}/sanctum/:path*` },
      { source: "/storage/:path*", destination: `${backendUrl}/storage/:path*` },
    ];
  },
};

export default nextConfig;
