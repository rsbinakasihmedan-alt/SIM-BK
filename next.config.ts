import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: [
        "localhost:3000",
        "localhost:3001",
        "192.168.137.95:3001",
        // Production domains — update sesuai domain Hostinger Anda
        "rsubinakasihmdn.com",
        "*.rsubinakasihmdn.com",
      ],
    },
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.binakasih.co.id" },
      { protocol: "https", hostname: "**.rsubinakasihmdn.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },
  // Suppress Leaflet SSR warning
  webpack: (config) => {
    config.resolve.fallback = { ...config.resolve.fallback, fs: false };
    return config;
  },
};

export default nextConfig;
