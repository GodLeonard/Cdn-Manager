import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Native Node addons must be loaded at runtime, not bundled.
  serverExternalPackages: ["better-sqlite3", "sharp"],
};

export default nextConfig;
