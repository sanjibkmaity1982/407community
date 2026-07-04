import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, s-maxage=86400",
          },
        ],
      },
      {
        source: "/tracker",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, s-maxage=86400",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

