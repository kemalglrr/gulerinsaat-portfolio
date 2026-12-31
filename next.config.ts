import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'pub-85839c37d61540a4bac58f227b9f18ae.r2.dev',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'media.guleryapiproje.com',
        port: '',
        pathname: '/**',
      },
    ],
    // Vercel Hobby: ayda 5.000 dönüştürme. Her format × genişlik ayrı sayılır,
    // o yüzden sadece webp ve az sayıda genişlik.
    formats: ['image/webp'],
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [64, 128, 384], // 64/128: logo (1x/2x), 384: modal küçük resimleri
    // R2'deki dosyalar benzersiz adla yükleniyor, içerik değişmiyor → 31 gün önbellek.
    minimumCacheTTL: 2678400,
  },
};

export default nextConfig;
