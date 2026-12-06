import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@repo/db"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  async redirects() {
    // After buying a custom domain, add a 301 redirect from the old *.vercel.app
    // host to your canonical domain, for example:
    // {
    //   source: "/:path*",
    //   has: [{ type: "host", value: "gearopsy-blog.vercel.app" }],
    //   destination: "https://gearopsy.com/:path*",
    //   permanent: true,
    // },
    return [];
  },
};

export default nextConfig;
