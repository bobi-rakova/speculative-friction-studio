import type { NextConfig } from "next";

// Static export: the v1 foundation runs entirely in the browser (localStorage store),
// so it can be hosted anywhere as plain files. Drop `output` once a real backend lands.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
