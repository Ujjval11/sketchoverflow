import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "gqegzavdcfxqsgsbkmeq.supabase.co" },
      { protocol: "https", hostname: "*.r2.cloudflarestorage.com" },
      { protocol: "https", hostname: "*.r2.dev" },
    ],
  },
  async redirects() {
    return [
      // Legacy / old-site URLs flagged in Search Console
      { source: "/Download", destination: "/", permanent: true },
      { source: "/download", destination: "/", permanent: true },
      { source: "/$", destination: "/", permanent: true },

      // Retired category slugs -> closest live category or guide
      { source: "/category/hands", destination: "/category/hands-and-feet", permanent: true },
      { source: "/category/feet", destination: "/category/hands-and-feet", permanent: true },
      { source: "/category/perspective", destination: "/guides/perspective-drawing-practice", permanent: true },
      { source: "/category/animal-drawing", destination: "/category/object-drawing", permanent: true },
      { source: "/category/animals", destination: "/category/object-drawing", permanent: true },
      { source: "/category/still-life", destination: "/category/object-drawing", permanent: true },
      { source: "/category/figure-drawing", destination: "/category/human-figure", permanent: true },
      { source: "/category/gesture-drawing", destination: "/guides/gesture-drawing-practice", permanent: true },
    ]
  },
  async headers() {
    return [
      {
        source: "/:path((?!_next/static|_next/image|favicon.ico|icon.svg|logo.svg|logos/|api/).*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate",
          },
        ],
      },
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ]
  },
}

export default nextConfig

import('@opennextjs/cloudflare').then(m => m.initOpenNextCloudflareForDev());
