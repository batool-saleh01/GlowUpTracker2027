import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // cacheComponents: true,
  // partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  output: "export",
  allowedDevOrigins: ["192.168.1.15"]
  // allowedDevOrigins: ["0.0.0.0"]
};

export default nextConfig;
