const toolFocus = {
  "ukuran-layar": "display",
  "rt60-sabine": "acoustics",
  "throw-distance-proyektor": "projection",
} as const;

export const RETIRED_TOOL_PATHS = [
  "/learn/alat",
  ...Object.keys(toolFocus).map((slug) => `/learn/alat/${slug}`),
];

export type LegacyToolSlug = keyof typeof toolFocus;

export function planAnalysisHref(slug: LegacyToolSlug): string {
  return `/plan?focus=${toolFocus[slug]}`;
}

/** Resolve only the four retired routes. Unrelated educational URLs pass through. */
export function retiredToolDestination(pathname: string, hasInputs = false): string | null {
  const path = pathname.replace(/\/$/, "");
  let destination: string;
  if (path === "/learn/alat") {
    destination = "/plan";
  } else {
    const prefix = "/learn/alat/";
    if (!path.startsWith(prefix)) return null;
    const slug = path.slice(prefix.length);
    if (!Object.hasOwn(toolFocus, slug)) return null;
    destination = planAnalysisHref(slug as LegacyToolSlug);
  }
  if (!hasInputs) return destination;
  return `${destination}${destination.includes("?") ? "&" : "?"}legacy=1`;
}

/** Resolve legacy links in stored articles at render time, without editing CMS content. */
export function migrateEditorialLink(href: string, siteOrigin: string): string {
  try {
    const origin = new URL(siteOrigin).origin;
    const url = new URL(href, origin);
    const isACTA = url.origin === origin || url.origin === "https://www.actainstalasiaudiovisual.com" ||
      url.origin === "https://actainstalasiaudiovisual.com";
    if (isACTA) return retiredToolDestination(url.pathname, url.search.length > 1) ?? href;
  } catch {
    // Leave other links under the renderer's existing handling.
  }
  return href;
}
