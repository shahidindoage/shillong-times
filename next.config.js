// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/wp-content/uploads/:path*',
        destination: 'https://theshillongtimes.com/wp-content/uploads/:path*',
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'theshillongtimes.com',
      },
    ],
  },
};

module.exports = nextConfig;