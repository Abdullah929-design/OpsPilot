import type { NextConfig } from "next";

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
};

export default nextConfig;
