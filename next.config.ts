import type { NextConfig } from "next";
import { NEXT_UPLOAD_BODY_SIZE_LIMIT } from "./lib/upload/limits";
import withBundleAnalyzer from "@next/bundle-analyzer";


const nextConfig: NextConfig = {
  serverExternalPackages: [
    "metascraper",
    "metascraper-author",
    "metascraper-date",
    "metascraper-description",
    "metascraper-image",
    "metascraper-lang",
    "metascraper-logo",
    "metascraper-media-provider",
    "metascraper-publisher",
    "metascraper-title",
    "metascraper-url",
    "metascraper-audio",
    "metascraper-video",
    "metascraper-iframe",
    "metascraper-youtube",
    "metascraper-spotify",
    "metascraper-soundcloud",
    "metascraper-x",
    "metascraper-tiktok",
    "metascraper-amazon",
    "@metascraper/helpers",
    "re2",
    "url-regex-safe",
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "api.dicebear.com",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "assets.capcons.social",
      },
      {
        protocol: "https",
        hostname: "i.pinimg.com",
      },
    ],
    unoptimized: true,
  },

  experimental: {
    proxyClientMaxBodySize: NEXT_UPLOAD_BODY_SIZE_LIMIT,
    serverActions: {
      bodySizeLimit: NEXT_UPLOAD_BODY_SIZE_LIMIT,
    },
  },
};

const plugins = [withBundleAnalyzer({ enabled: process.env.ANALYZE === "true" })];

export default plugins.reduce((config, plugin) => plugin(config), nextConfig as NextConfig);
