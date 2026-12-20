import type { Metadata } from "next";

// Keep the metadata and sitemap aligned with the public Learn catalog.
export const LEARN_LAUNCH_MIN_LESSONS = 8;

export function learnRobotsMeta(materialCount: number): Metadata["robots"] {
  const launched =
    Number.isFinite(materialCount) && materialCount >= LEARN_LAUNCH_MIN_LESSONS;
  return { index: launched, follow: true };
}
