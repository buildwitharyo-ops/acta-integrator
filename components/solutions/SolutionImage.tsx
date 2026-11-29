"use client";

import Image from "next/image";
import { homepageConceptImageSrc, homepageSolutionConcept } from "@/lib/homepage-solution-imagery";
import { mediaUrl } from "@/lib/media";

export type SolutionImageSource = {
  slug: string | null;
  hero_image_path: string | null;
  hero_image_url_ext: string | null;
  hero_image_alt: string | null;
};

export function SolutionImage({ solution, fallbackAlt, sizes, className, priority }: {
  solution: SolutionImageSource;
  fallbackAlt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  const concept = homepageSolutionConcept(solution);
  const src = concept
    ? homepageConceptImageSrc(concept.asset, 800)
    : mediaUrl({ storage_path: solution.hero_image_path, external_url: solution.hero_image_url_ext });
  if (!src) return null;

  return (
    <Image
      src={src}
      alt={concept?.alt ?? fallbackAlt}
      loader={concept ? ({ width }) => homepageConceptImageSrc(concept.asset, width) : undefined}
      fill
      priority={priority}
      sizes={sizes}
      className={className}
    />
  );
}
