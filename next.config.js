/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return ["/auth", "/oauth/:path*", "/api/oauth/:path*"].map(source => ({ source, headers: [
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "Cache-Control", value: "no-store" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
    ] }));
  },
};

export default nextConfig;
