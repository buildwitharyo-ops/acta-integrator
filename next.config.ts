import type { NextConfig } from "next";
import createBundleAnalyzer from "@next/bundle-analyzer";
import { IMAGE_REMOTE_HOSTS } from "./lib/image-hosts";
import { RETIRED_TOOL_PATHS } from "./lib/plan/links";

const withBundleAnalyzer = createBundleAnalyzer({ enabled: process.env.ANALYZE === "true" });

const legacyServicePath = "/jasa-instalasi-audio-visual";

// Legacy SEO slugs → new solution routes (03 §5.2/5.3). permanent: true → 308 (≈301).
const legacyRedirects = [
  { source: "/instalasi-audio-visual-gereja", destination: "/solutions/house-of-worship", permanent: true },
  { source: "/smart-classroom-indonesia", destination: "/solutions/smart-classroom-training-room", permanent: true },
  { source: "/sistem-ruang-rapat-cerdas", destination: "/solutions/smart-meeting-room", permanent: true },
  { source: "/instalasi-audio-visual-auditorium", destination: "/solutions/auditorium-performance-hall", permanent: true },
  { source: "/instalasi-audio-visual-cafe", destination: "/solutions/pa-commercial-sound-system", permanent: true },
  { source: "/instalasi-sound-system-lapangan-indoor", destination: "/solutions/sports-entertainment-venue", permanent: true },
  { source: "/studio-podcast-indonesia", destination: "/solutions/broadcast-podcast-studio", permanent: true },
  { source: "/home-entertainment-system-indonesia", destination: "/solutions", permanent: true },
];

const nextConfig: NextConfig = {
  // Crawlers and JS-free clients need the canonical for each catalog page in the HTML head.
  htmlLimitedBots: /.*/,
  trailingSlash: false,
  // The migrated service and tools accept either spelling in one hop.
  skipTrailingSlashRedirect: true,
  async redirects() {
    // Vercel promotes the generic 308 slash rule ahead of named redirects.
    // Exclude one-hop destinations from that rule regardless of runtime ordering.
    const exclusions = [legacyServicePath, ...RETIRED_TOOL_PATHS].map((path) => path.slice(1)).join("|");
    // Restore Next's trailingSlash:false normalization for every other page.
    // Route-config Locations are relative, including behind a reverse proxy.
    return [
      // The former WordPress service page and its slash variant now share the solutions hub.
      // Match both before slash normalization so old links take a single permanent hop.
      {
        source: `${legacyServicePath}{/}?`,
        destination: "/solutions",
        permanent: true,
      },
      {
        source: `/:path((?!(?:${exclusions})/$).+)/`,
        destination: "/:path",
        permanent: true,
      },
      ...legacyRedirects,
    ];
  },
  // Image Optimization is fully off Vercel's meter (see lib/image-loader.ts for the why).
  // Hobby allows 5.000 transformasi/bulan and bills one on every cache MISS *and STALE*; with
  // Supabase Storage sending `cache-control: no-cache` the effective TTL was minimumCacheTTL
  // (60 s), so each variant was re-billed every minute until `/_next/image` started returning 402.
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    // Kept in sync with the Media module's validator even though a custom loader bypasses
    // remotePatterns — so reverting to the built-in optimizer stays a one-line change.
    remotePatterns: IMAGE_REMOTE_HOSTS,
    // Trimmed from the 8+8 defaults: every extra entry is another srcset candidate (and, if the
    // built-in optimizer is ever re-enabled, another billable transformation).
    deviceSizes: [640, 828, 1080, 1440, 1920],
    imageSizes: [96, 192, 384],
    qualities: [75],
    formats: ["image/webp"],
    minimumCacheTTL: 2678400, // 31 hari — Vercel's own recommendation for reducing transformations
  },
};

export default withBundleAnalyzer(nextConfig);
