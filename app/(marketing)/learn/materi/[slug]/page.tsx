import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MaterialHeader, RelatedMaterial } from "@/components/learn/studio/MaterialHeader";
import { Scenario } from "@/components/learn/studio/Scenario";
import type { StoryKey } from "@/lib/learn/studio-content";
import { stories, sources } from "@/lib/learn/studio-lessons";
import { Checklist } from "@/components/learn/studio/Checklist";
import { Course } from "@/components/learn/studio/Course";
import { MatrixExercise, ScreenComparison } from "@/components/learn/studio/Exercises";
import styles from "@/components/learn/studio/studio.module.css";
import { materialHref, materials, projectPath, triputra } from "@/lib/learn/studio";
import { buildMetadata } from "@/lib/seo";
import { learnRobotsMeta } from "@/lib/learn/noindex";

type Props = { params: Promise<{ slug: string }> };
const action = "inline-flex min-h-11 items-center font-medium text-accent-text underline underline-offset-4";

export const dynamicParams = false;

function isStory(key: string): key is StoryKey {
  return Object.hasOwn(stories, key);
}

export function generateStaticParams() {
  return materials.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const material = materials.find(item => item.slug === slug);
  if (!material) return {};
  return {
    ...buildMetadata({ title: `${material.title} | ACTA Learn`, description: material.description, path: materialHref(slug) }),
    robots: learnRobotsMeta(materials.length),
  };
}

export default async function MaterialPage({ params }: Props) {
  const { slug } = await params;
  const material = materials.find(item => item.slug === slug);
  if (!material) notFound();
  const key = material.key;
  const isCourse = key === "hybrid" || key === "matrix";
  const storyKey = isStory(key) ? key : null;
  const photo = triputra.views[1]!.photo;

  return (
    <div className="container pb-section">
      <MaterialHeader material={material} intro={storyKey ? stories[storyKey].intro : undefined} />
      <div className="mt-5 md:mt-7">
        {isCourse && <Course key={key} course={key} />}
        {key === "guide" && (
          <article className="grid max-w-4xl gap-6">
            <ScreenComparison />
            <section className="border-t border-border pt-6">
              <h2 className="heading-md">Apa yang perlu diminta saat demo?</h2>
              <p className="body-md mt-3">Buka dokumen yang biasa dibahas tim. Dari kursi terjauh, periksa apakah angka dan ekspresi peserta bisa diikuti bersamaan. Minta satu rekan bergabung dari luar ruangan untuk mengecek materi yang terkirim.</p>
              <p className={styles.note}><strong>Contoh brief untuk vendor</strong><br />Kami perlu melihat dokumen dan peserta online bersamaan saat berganti presenter. Catatan pribadi presenter tetap di laptop masing-masing.</p>
            </section>
          </article>
        )}
        {key === "project" && (
          <article className="grid max-w-4xl gap-7">
            <figure>
              {/* Responsive local documentation photo shared with the project page. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.src} srcSet={photo.srcSet} sizes="(min-width: 960px) 896px, 94vw" alt={photo.alt} width={1040} height={585} className="aspect-video w-full rounded-sm object-cover" />
              <figcaption className="body-sm mt-2 text-muted-foreground">Dokumentasi ACTA · PT Triputra Agro Persada</figcaption>
            </figure>
            <section>
              <h2 className="heading-md">{triputra.views[0].title}</h2>
              <p className="body-md mt-2">{triputra.views[0].detail}</p>
              <p className="body-md mt-2">{triputra.views[1]!.detail}</p>
              <Link href={projectPath} className={action}>Lihat dokumentasi proyek →</Link>
            </section>
            <section>
              <h2 className="heading-md mb-3">Coba tiga konfigurasi ruang</h2>
              <p className="body-md mb-4 text-muted-foreground">Model 3D menyederhanakan tiga kondisi dengan laptop A, B, dan C sebagai sumber contoh.</p>
              <MatrixExercise initialPartition="pair" />
            </section>
          </article>
        )}
        {material.category === "field-notes" ? (
          <div className="max-w-3xl"><Checklist key={key} kind={material.key} title={material.title} /></div>
        ) : storyKey ? (
          <Scenario key={key} topic={storyKey} story={stories[storyKey]} />
        ) : null}
      </div>
      <details className="mt-10 border-t border-border">
        <summary className="cursor-pointer py-4 font-medium focus-visible:outline-2">Sumber dan bacaan lanjutan</summary>
        <ul>{sources[key].map(source => (
          <li key={source.href}><a className={action} href={source.href}>{source.label} ↗</a></li>
        ))}</ul>
      </details>
      <RelatedMaterial current={key} />
    </div>
  );
}
