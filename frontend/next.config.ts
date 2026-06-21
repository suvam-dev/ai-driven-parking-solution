import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://backend-indol-ten-95.vercel.app/api/:path*',
      },
    ];
  },
};

export default nextConfig;
