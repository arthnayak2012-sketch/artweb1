import { imageHosts } from './image-hosts.config.mjs';

/** @type {import('next').NextConfig} */
const nextConfig = {
  productionBrowserSourceMaps: false,
  distDir: process.env.DIST_DIR || '.next',

  typescript: {
    ignoreBuildErrors: true,
  },

  eslint: {
    ignoreDuringBuilds: true,
  },

  compress: true,
  poweredByHeader: false,
  devIndicators: false,

  // ── Performance: experimental optimisations ──────────────────────────────
  experimental: {
    optimizePackageImports: ['@heroicons/react', 'recharts'],
  },

  images: {
    remotePatterns: imageHosts,
    minimumCacheTTL: 31536000,
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [360, 414, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 112, 128, 144, 256, 320, 384],
    qualities: [75, 80, 85, 90, 95],
    dangerouslyAllowSVG: false,
    contentDispositionType: 'attachment',
    unoptimized: false,
  },

  async headers() {
    return [
      {
        source: '/assets/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  }
};
export default nextConfig;