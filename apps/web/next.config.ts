import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@lifune/shared'],
  reactStrictMode: true,
};

export default nextConfig;
