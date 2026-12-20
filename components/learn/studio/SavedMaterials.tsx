"use client";

import Link from "next/link";
import { useSaved } from "@/lib/learn/save/useSaved";
import { materialHref, materials, sections } from "@/lib/learn/studio";

export function SavedMaterials() {
  const { ready, savedIds } = useSaved();
  const selected = materials.filter(item => savedIds.has(item.id));
  if (!ready || !selected.length) return null;
  return (
    <section id="simpanan" className="mt-10 scroll-mt-24 border-t border-border pt-5" aria-labelledby="simpanan-title">
      <h2 id="simpanan-title" className="heading-md">Materi tersimpan</h2>
      <ul className="mt-2 divide-y divide-border">
        {selected.map(item => (
          <li key={item.id}>
            <Link className="group grid min-h-11 items-center gap-1 py-3 sm:grid-cols-[10rem_1fr]" href={materialHref(item.slug)}>
              <span className="mono-spec text-muted-foreground">{sections.find(entry => entry.id === item.category)?.label}</span>
              <span className="font-medium group-hover:text-accent-text group-hover:underline">{item.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
