import type { NextConfig } from "next";

// Static export: the MVP runs entirely in the browser (localStorage store),
// so it can be hosted anywhere as plain files. Drop `output` once a real backend lands.
//
// NEXT_PUBLIC_BASE_PATH lets the same build be served from a sub-path, e.g. GitHub Pages
// without a custom domain (https://<user>.github.io/<repo>/). Leave it empty on speculativefriction.tech.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  basePath,
};

export default nextConfig;
