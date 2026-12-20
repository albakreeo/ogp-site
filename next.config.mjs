// The widths used with photo() in lib/site/ui.tsx must be in these lists.
const imageSizes = [32, 48, 64, 96, 128, 160, 256, 320, 384];
const deviceSizes = [640, 750, 828, 1080, 1200, 1920];

// CSP runs in report-only mode first, so it cannot break Google Tag Manager while its reports are reviewed.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.google-analytics.com https://*.googleadservices.com https://*.doubleclick.net https://*.google.com https://connect.facebook.net https://analytics.tiktok.com https://sc-static.net",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  "connect-src 'self' https:",
  "frame-src https://www.googletagmanager.com https://*.doubleclick.net https://*.google.com https://www.facebook.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: { globalNotFound: true },
  images: {
    formats: ["image/avif", "image/webp"],
    imageSizes,
    deviceSizes,
    qualities: [75],
    localPatterns: [{ pathname: "/img/**" }],
    // blog covers, pictures in posts and author photos, uploaded from /admin/blog to a public Vercel Blob store
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com", pathname: "/**" }],
    minimumCacheTTL: 2678400,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
          { key: "Content-Security-Policy-Report-Only", value: csp },
        ],
      },
      {
        // Previews and *.vercel.app copies must stay out of search; only the real domain is indexable.
        source: "/:path*",
        missing: [{ type: "host", value: "(www\\.)?ogpdigital\\.com" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/llms.txt",
        headers: [{ key: "Content-Type", value: "text/plain; charset=utf-8" }],
      },
    ];
  },
};

export default nextConfig;
