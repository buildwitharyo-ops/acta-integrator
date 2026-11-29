import "server-only";
import { createHash } from "node:crypto";
import published from "./solution-cms-defaults.json";

type Defaults = { headline: string; intro: string | null; annotations: string; pain: string; scope: string; system?: string; cta: string; seoDescription: string };

// Only replace the published template. A later change made in the CMS wins.
// Hash the visible fields in a fixed order, independent of JSON object key order.
export const solutionDefaults: Readonly<Record<string, Defaults | undefined>> = published;
export function matchesDefault(fields: unknown[], signature?: string) {
  return !!signature && createHash("sha256").update(JSON.stringify(fields)).digest("hex").slice(0, 16) === signature;
}
