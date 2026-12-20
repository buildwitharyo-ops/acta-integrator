import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SaveButton } from "@/components/learn/save/SaveButton";
import { formatLabel, materialHref, materials, sections, type MaterialKey } from "@/lib/learn/studio";

type Material = (typeof materials)[number];

export function MaterialHeader({ material, intro }: { material: Material; intro?: string }) {
  const section = sections.find(item => item.id === material.category)!;
  const isCourse = material.key === "hybrid" || material.key === "matrix";
  return (
    <header>
      <div className="flex flex-wrap items-center justify-between gap-x-3 py-2">
        <Link href="/learn" className="inline-flex min-h-11 items-center gap-2 font-semibold tracking-tight hover:text-accent-text">
          <ArrowLeft size={17} aria-hidden="true" /> ACTA Learn
        </Link>
        <div className="min-h-11">
          <SaveButton articleId={material.id} title={material.title} className="min-w-28 px-3" />
        </div>
      </div>
      <nav aria-label="Segmen ACTA Learn" className="flex flex-wrap justify-between gap-x-2 border-y border-border md:grid md:grid-cols-4 md:gap-x-8">
        {/* Native fragment navigation restores :target and focus on the selected collection. */}
        {sections.map(item => (
          <a key={item.id} href={`/learn#${item.id}`}
            aria-current={item.id === section.id ? "location" : undefined}
            className="flex min-h-11 items-center border-b-2 border-transparent py-2 text-[clamp(.75rem,3.4vw,.94rem)] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 aria-[current=location]:border-accent-text aria-[current=location]:font-semibold aria-[current=location]:text-accent-text md:min-h-12 md:text-base">
            {item.label}
          </a>
        ))}
      </nav>
      <div className="border-b border-border py-4 md:py-6">
        <p className="mono-spec flex flex-wrap items-baseline gap-x-3 gap-y-1 text-muted-foreground">
          <span className="font-semibold text-accent-text">{section.name}</span>
          <span>{formatLabel(material.key)}</span>
        </p>
        <div className="mt-2 grid gap-3 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-12">
          <h1 className="max-w-[26ch] text-balance text-[clamp(1.75rem,3.6vw,3.4rem)] font-semibold leading-[1.06] tracking-[-.05em]">{material.title}</h1>
          <div>
            <p className="max-w-prose text-[.97rem] leading-relaxed text-muted-foreground md:text-[1.06rem]">{intro ?? material.description}</p>
            {isCourse && <p className="body-sm mt-2 text-muted-foreground">Simulasi memakai sumber video contoh. Konfigurasi aktual mengikuti rancangan tiap ruang.</p>}
          </div>
        </div>
      </div>
    </header>
  );
}

// Match topics by stable keys so editorial reordering never changes a destination.
const related: Record<MaterialKey, MaterialKey> = {
  guide: "hybrid", hybrid: "guide", project: "matrix", matrix: "project",
  presenter: "sharing", zones: "matrix",
  mic: "theatre", camera: "shots", sharing: "playback", captions: "gallery",
  studio: "echo", campus: "camera", theatre: "feedback", gallery: "playback",
  echo: "soundcheck", feedback: "mic", dante: "studio",
  soundcheck: "echo", shots: "campus", playback: "captions",
};

export function RelatedMaterial({ current }: { current: MaterialKey }) {
  const item = materials.find(candidate => candidate.key === related[current]);
  const category = materials.find(candidate => candidate.key === current)?.category;
  const section = sections.find(candidate => candidate.id === category);
  if (!item || !section) return null;
  const collection = materials.filter(candidate => candidate.category === section.id);
  const next = collection[collection.findIndex(candidate => candidate.key === current) + 1];
  const relatedSection = sections.find(candidate => candidate.id === item.category)!;

  return (
    <nav aria-label="Lanjut belajar" className="mt-8 grid gap-x-10 border-y border-border sm:grid-cols-2">
      <a href={next ? materialHref(next.slug) : `/learn#${section.id}`}
        className="group flex items-center justify-between gap-4 py-5 hover:text-accent-text focus-visible:outline-2">
        <span>
          <span className="body-sm block text-accent-text">{next ? `Berikutnya di ${section.label}` : "Kembali ke segmen"}</span>
          <span className="heading-md mt-1 block">{next?.title ?? section.label}</span>
        </span>
        <ArrowRight aria-hidden="true" size={20} className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
      </a>
      {item.key !== next?.key && (
        <Link href={materialHref(item.slug)}
          className="group flex items-center justify-between gap-4 border-t border-border py-5 hover:text-accent-text focus-visible:outline-2 sm:border-t-0 sm:border-l sm:pl-6">
          <span>
            <span className="body-sm block text-muted-foreground">Materi terkait · {relatedSection.label}</span>
            <span className="body-lg mt-1 block font-medium">{item.title}</span>
          </span>
          <ArrowRight aria-hidden="true" size={18} className="shrink-0" />
        </Link>
      )}
    </nav>
  );
}
