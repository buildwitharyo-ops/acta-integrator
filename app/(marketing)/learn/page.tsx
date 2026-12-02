import type { Metadata } from "next";
import Link from "next/link";
import { LearnHero } from "@/components/learn/hub/LearnHero";
import { LessonRow } from "@/components/learn/hub/LessonRow";
import { PathCard } from "@/components/learn/hub/PathCard";
import { formatReviewMonth } from "@/components/learn/hub/ReviewedStamp";
import { RoleChips } from "@/components/learn/hub/RoleChips";
import { SearchTrigger } from "@/components/learn/hub/SearchTrigger";
import { JsonLd } from "@/components/shared/JsonLd";
import { breadcrumbNode, itemListNode, ORG_ID } from "@/lib/jsonld";
import { GLOSSARY_TERMS } from "@/lib/learn/glossary";
import { LEARN_LAUNCH_MIN_LESSONS, learnRobotsMeta } from "@/lib/learn/noindex";
import { LEARN_ROLES, getLearnRole, rolesFromTags, type LearnRoleId } from "@/lib/learn/roles";
import { ROOM_ARCHETYPES, roomHref } from "@/lib/learn/rooms";
import { buildSearchCorpus } from "@/lib/learn/search/corpus";
import type { LearnLesson, LearnPath, LearnPathLesson } from "@/lib/learn/types";
import { getLearnLessons, getPublishedLessonCount } from "@/lib/queries/learn/lessons";
import { getLearnPathLessons, getLearnPaths } from "@/lib/queries/learn/paths";
import { getPageSections } from "@/lib/queries/pages";
import { buildMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site-url";

export const dynamic = "force-static";

const linkClass = "inline-flex min-h-11 items-center text-sm font-medium text-accent-text underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-4";

function courseDescription(promise: string): string {
  const clean = promise.replace(/\s+/g, " ").trim();
  if (clean.length <= 60) return clean;
  const cut = clean.slice(0, 59);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 30 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:—-]$/, "")}…`;
}

/**
 * `ItemList` + `Course` — the ONE page on this site where `Course` earns
 * anything (02 §8.4). Google's Course List carousel requires **≥3** courses plus
 * a provider; below that the markup is inert at best and invalid at worst, so
 * the caller omits it entirely rather than shipping a carousel that cannot
 * render. `hasCourseInstance` is deliberately absent — it implies scheduled
 * cohorts ACTA does not run — and `isAccessibleForFree` is the honest signal.
 */
function courseListNode(paths: readonly LearnPath[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: paths.map((path, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Course",
        "@id": `${absoluteUrl(`/learn/jalur/${path.slug}`)}#course`,
        url: absoluteUrl(`/learn/jalur/${path.slug}`),
        name: path.title,
        description: courseDescription(path.promise),
        inLanguage: "id-ID",
        isAccessibleForFree: true,
        provider: { "@id": ORG_ID },
      },
    })),
  };
}

function totalMinutes(steps: readonly LearnPathLesson[]): number {
  return steps.reduce((sum, step) => sum + (step.reading_time ?? 0), 0);
}

function newestReview(lessons: readonly LearnLesson[]): string | null {
  let newest: string | null = null;
  for (const lesson of lessons) {
    const candidate = lesson.reviewed_at ?? lesson.published_at;
    if (!candidate) continue;
    if (!newest || Date.parse(candidate) > Date.parse(newest)) newest = candidate;
  }
  return newest;
}

// Keep the site's editable Learn intro while retiring any old calculator promotion.
function introText(value: unknown, fallback: string): string {
  if (typeof value !== "string" || !value.trim() || /kalkulator|calculator|alat hitung/i.test(value)) return fallback;
  return value.trim();
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    ...buildMetadata({
      title: "Learn with ACTA — Modul dan Artikel Audio Visual",
      description: "Pelajari sistem audio visual melalui modul, studi ruang, dan glosarium teknis ACTA.",
      path: "/learn",
    }),
    robots: learnRobotsMeta(await getPublishedLessonCount()),
  };
}

export default async function LearnHubPage() {
  const [paths, lessons, publishedLessons, sections] = await Promise.all([
    getLearnPaths(),
    getLearnLessons(),
    getPublishedLessonCount(),
    getPageSections("learn_hub"),
  ]);
  const intro = sections.intro ?? {};
  const syllabi = await Promise.all(paths.map((path) => getLearnPathLessons(path.slug)));
  const roleCounts = LEARN_ROLES.reduce(
    (acc, role) => {
      acc[role.id] = lessons.filter((lesson) => lesson.tags.includes(role.tag)).length;
      return acc;
    },
    {} as Record<LearnRoleId, number>,
  );

  const docs = buildSearchCorpus({
    lessons,
    paths,
    rooms: ROOM_ARCHETYPES.map((room) => ({ slug: room.slug, title: room.title, excerpt: room.promise })),
    glossary: GLOSSARY_TERMS.map((term) => ({
      anchor: term.id,
      term: term.term,
      definition: term.definition,
      aliases: Object.values(term.register).flat(),
    })),
  });
  const paletteJalur = paths.map((path) => ({
    label: path.title,
    href: `/learn/jalur/${path.slug}`,
    hint: path.promise,
  }));

  const reviewMonth = formatReviewMonth(newestReview(lessons));

  // Structured data is emitted only once the section is indexable. Below the
  // gate every /learn URL is `noindex`, and a `BreadcrumbList` whose nodes all
  // point at noindex URLs asserts a hierarchy Google is being told to ignore —
  // and an `ItemList` of Courses on a noindex hub can never surface a carousel.
  const indexed = publishedLessons >= LEARN_LAUNCH_MIN_LESSONS;
  const jsonLd: object[] = [];
  if (indexed) {
    jsonLd.push(
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Learn", path: "/learn" },
      ]),
    );
    if (paths.length >= 3) {
      jsonLd.push(courseListNode(paths));
    } else if (paths.length > 0) {
      // Below three published jalur the Course carousel cannot render, so the
      // list ships as a plain ItemList of pages — no Course markup at all.
      jsonLd.push(
        itemListNode(paths.map((path) => ({ name: path.title, path: `/learn/jalur/${path.slug}` }))),
      );
    }
  }

  return (
    <>
      {jsonLd.length > 0 ? <JsonLd data={jsonLd} /> : null}
      <LearnHero
        eyebrow={introText(intro.eyebrow, "LEARN WITH ACTA")}
        headline={introText(intro.headline, "Belajar sistem audio visual.")}
        lede={introText(intro.subheadline, "Ikuti modul sesuai topik, atau baca bagaimana pilihan layar, tata suara, dan akustik berubah dari satu ruang ke ruang lain.")}
        specs={[
          ...(lessons.length ? [{ label: "pelajaran terbit", value: String(lessons.length) }] : []),
          { label: "studi ruang", value: String(ROOM_ARCHETYPES.length) },
          ...(reviewMonth ? [{ label: "review pelajaran", value: reviewMonth }] : []),
        ]}
      >
        <nav aria-label="Bagian Learn" className="mb-5 flex flex-wrap gap-x-7">
          <a href="#modules" className={linkClass}>Modules ↓</a>
          <a href="#articles" className={linkClass}>Articles ↓</a>
        </nav>
        <SearchTrigger docs={docs} jalur={paletteJalur} label="Cari modul, artikel, atau istilah" variant="field" />
      </LearnHero>

      <section id="modules" aria-labelledby="modules-title" className="container scroll-mt-20 py-section">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
          <div>
            <h2 id="modules-title" className="display-md">Modules</h2>
            <p className="body-md mt-3 max-w-prose text-muted-foreground">Pelajaran mandiri dan jalur belajar sistem AV dari ACTA.</p>
          </div>
          <Link href="/learn/jalur" className={linkClass}>Lihat jalur belajar →</Link>
        </div>
        {paths.length > 0 ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {paths.map((path, index) => {
              const steps = syllabi[index] ?? [];
              return (
                <PathCard
                  key={path.id}
                  href={`/learn/jalur/${path.slug}`}
                  title={path.title}
                  eyebrow={path.eyebrow}
                  promise={path.promise}
                  lessonCount={steps.length}
                  totalMinutes={totalMinutes(steps) || null}
                  roleLabel={getLearnRole(path.role)?.label ?? null}
                  publishedAt={path.published_at}
                />
              );
            })}
          </div>
        ) : null}
        {lessons.length > 0 ? (
          <RoleChips className="mt-8" counts={roleCounts} total={lessons.length} listClassName="border-t border-border">
            <ul>
              {lessons.map((lesson) => (
                <LessonRow
                  key={lesson.id}
                  href={`/learn/${lesson.slug}`}
                  title={lesson.title}
                  excerpt={lesson.excerpt}
                  roleIds={rolesFromTags(lesson.tags).map((role) => role.id)}
                  readingTime={lesson.reading_time}
                  reviewedAt={lesson.reviewed_at}
                  publishedAt={lesson.published_at}
                />
              ))}
            </ul>
          </RoleChips>
        ) : (
          <p className="body-md mt-6 text-muted-foreground">Daftar pelajaran belum tersedia. Anda dapat membaca studi ruang di bagian Articles.</p>
        )}
      </section>

      <section id="articles" aria-labelledby="articles-title" className="container scroll-mt-20 pb-expansive">
        <div className="border-t border-border pt-8">
          <h2 id="articles-title" className="display-md">Articles</h2>
          <p className="body-md mt-3 max-w-prose text-muted-foreground">Studi ruang dan catatan teknis tentang keputusan desain AV di lapangan.</p>
        </div>
        <ul className="mt-7 divide-y divide-border border-y border-border">
          {ROOM_ARCHETYPES.map((room) => (
            <li key={room.slug}>
              <Link href={roomHref(room.slug)} className="group grid items-baseline gap-2 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:gap-8">
                <span className="heading-md text-pretty group-hover:text-accent-text">{room.title} →</span>
                <span className="body-sm text-muted-foreground">{room.promise}</span>
              </Link>
            </li>
          ))}
        </ul>
        <nav aria-label="Rujukan dan berita" className="mt-5 flex flex-wrap gap-x-7">
          <Link href="/learn/ruang" className={linkClass}>Arsitektur ruang →</Link>
          <Link href="/learn/glosarium" className={linkClass}>Glosarium AV →</Link>
          <Link href="/news" className={linkClass}>Berita industri AV →</Link>
        </nav>
      </section>
    </>
  );
}
