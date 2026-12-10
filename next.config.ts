import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 480, 640, 768, 1024, 1280, 1536, 1920, 2560],
    imageSizes: [64, 96, 128, 256, 384],
    // Admins may paste external image URLs (e.g. from a CDN or supplier site).
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        // Sessions created before the readable "signed in" marker existed get it on their next
        // page view. Applied by the router, so it costs no function time. See src/lib/session-cookie.ts.
        source: "/((?!api/|_next/|images/).*)",
        has: [{ type: "cookie", key: "decoritu_session" }],
        headers: [
          { key: "Set-Cookie", value: "decoritu_signed_in=1; Path=/; Max-Age=2592000; SameSite=Lax" },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
