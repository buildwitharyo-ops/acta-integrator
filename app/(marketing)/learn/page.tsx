import type { Metadata } from "next";
import { SearchTrigger } from "@/components/learn/hub/SearchTrigger";
import { StudioCatalog, StudioHero } from "@/components/learn/studio/StudioHub";
import { learnRobotsMeta } from "@/lib/learn/noindex";
import { lessonDoc } from "@/lib/learn/search/corpus";
import { formatLabel, materialHref, materials, sections } from "@/lib/learn/studio";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "ACTA Learn | Materi Interaktif Audio Visual",
    description: "Pelajari sistem AV lewat panduan memilih perangkat, bedah desain ruang, kelas teknis, dan lembar uji serah terima.",
    path: "/learn",
  }),
  robots: learnRobotsMeta(materials.length),
};

const shortcuts = sections.map(section => ({
  label: section.label,
  href: `/learn#${section.id}`,
  hint: section.name,
}));

const docs = materials.map(item => {
  const section = sections.find(entry => entry.id === item.category)!;
  const context = item.category === "projects"
    ? `${section.label} · ${formatLabel(item.key)}`
    : section.label;
  return {
    ...lessonDoc({
      slug: item.slug,
      title: item.title,
      excerpt: `${context} · ${item.description}`,
      tags: [...item.tags, section.name],
    }),
    slug: `materi/${item.slug}`,
    segment: section.label,
    href: materialHref(item.slug),
  };
});

export default function LearnHubPage() {
  return (
    <>
      <StudioHero>
        <SearchTrigger docs={docs} shortcuts={shortcuts} label="Cari materi Learn" />
      </StudioHero>
      <StudioCatalog />
    </>
  );
}
