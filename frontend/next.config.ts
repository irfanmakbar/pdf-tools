import type { NextConfig } from "next"

const uploadLimitMb = Math.max(1, Number(process.env.PDF_TOOLS_MAX_UPLOAD_MB ?? "50"))

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: {
    proxyClientMaxBodySize: `${uploadLimitMb + 1}mb`
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
        ]
      }
    ]
  },
  async rewrites() {
    const stirlingBaseUrl = process.env.STIRLING_PDF_URL ?? "http://127.0.0.1:8080"
    return [
      {
        source: "/api/:path*",
        destination: "http://127.0.0.1:8000/api/:path*"
      },
      {
        source: "/stirling-api/:path*",
        destination: `${stirlingBaseUrl}/api/v1/:path*`
      }
    ]
  }
}

export default nextConfig
