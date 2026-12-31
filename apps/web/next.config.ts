import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@lifune/shared'],
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ['lucide-react', 'motion'],
  },
};

export default nextConfig;
