import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    output: "export",
    trailingSlash: false,
    images: {
        unoptimized: true,
    },
    transpilePackages: [
        "@studio/contracts",
        "@studio/content",
        "@studio/commands",
        "@studio/search",
        "@studio/ui",
        "@studio/wasm",
    ],
    reactStrictMode: true,
    poweredByHeader: false,
};

export default nextConfig;
