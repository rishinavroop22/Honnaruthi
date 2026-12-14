import type { NextConfig } from "next";

/**
 * Static export for Cloudflare Pages: `npm run build` writes the finished site to out/.
 * Static export does not support Cache Components, Partial Prefetching or the default
 * image optimizer, so those are off (every page here is pre-built anyway).
 */
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
