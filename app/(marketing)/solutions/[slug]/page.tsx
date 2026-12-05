import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound, permanentRedirect } from "next/navigation";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { JsonLd } from "@/components/shared/JsonLd";
import type { SignalStage } from "@/components/shared/SignalChainDiagram";
import { PainPoints } from "@/components/solutions/PainPoints";
import { BroadcastStudioContent } from "@/components/solutions/BroadcastStudioContent";
import { RelatedArticles } from "@/components/solutions/RelatedArticles";
import { RelatedProducts } from "@/components/solutions/RelatedProducts";
import { ScopePillars } from "@/components/solutions/ScopePillars";
import { SolutionCta } from "@/components/solutions/SolutionCta";
import { SolutionHero } from "@/components/solutions/SolutionHero";
import { SystemDesign } from "@/components/solutions/SystemDesign";
import { breadcrumbNode, serviceNode } from "@/lib/jsonld";
import { SolutionProject } from "@/components/solutions/SolutionProject";
import { homepageSolutionConcept } from "@/lib/homepage-solution-imagery";
import { solutionImageAnnotations } from "@/lib/solution-image-annotations";
import { roomGuides, meetingProblemPhotos } from "@/lib/solution-projects";
import { matchesDefault, solutionDefaults } from "@/lib/solution-cms-defaults";
import { MeetingRoomProject } from "@/components/solutions/MeetingRoomProject";
import { MeetingRoomSignal } from "@/components/solutions/MeetingRoomSignal";
import { isDefaultMeetingSystem, meetingRoomCopy } from "@/lib/meeting-room-copy";
import { getSolutionArticles } from "@/lib/queries/articles";
import { getRedirectDestination } from "@/lib/queries/redirects";
import { getSolutionBySlug, getSolutionProducts, getSolutions } from "@/lib/queries/solutions";
import { buildMetadata } from "@/lib/seo";

type Params = { slug: string };

export async function generateStaticParams() {
  const solutions = await getSolutions();
  return solutions.filter((s) => s.slug).map((s) => ({ slug: s.slug! }));
}

function solutionDescription(slug: string, description: string | undefined) {
  if (slug === "smart-meeting-room" && description) return meetingRoomCopy(description);
  const guide = roomGuides[slug];
  return guide && (!description || description === solutionDefaults[slug]?.seoDescription) ? guide.intro : description;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const solution = await getSolutionBySlug(slug);
  if (!solution) return {};

  const description = solution.seo_description ?? solution.value_prop ?? undefined;

  // OG image comes from ./opengraph-image.tsx (branded template + hero) — no ogImage here.
  return buildMetadata({
    title: solution.seo_title ?? solution.name ?? undefined,
    description: solutionDescription(slug, description),
    path: `/solutions/${slug}`,
  });
}

type Section = { type: string | null; heading: string | null; body: string | null; items: unknown };
type ListItem = { title?: string; body?: string; description?: string; image_url?: string };

function isTemplateList(section: Section | undefined, signature?: string) {
  if (!section || !Array.isArray(section.items) || !section.items.length) return true;
  if (section.body) return false;
  const fields = (section.items as ListItem[]).map(i => [i.title ?? "", i.body ?? "", i.description ?? "", i.image_url ?? ""]);
  return matchesDefault([section.heading, fields], signature);
}

export default async function SolutionDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const { isEnabled: preview } = await draftMode();
  const solution = await getSolutionBySlug(slug, { preview });

  if (!solution) {
    const dest = await getRedirectDestination(`/solutions/${slug}`);
    if (dest) permanentRedirect(dest);
    notFound();
  }

  const meeting = slug === "smart-meeting-room";
  const studio = slug === "broadcast-podcast-studio";
  const studioBrief = studio ? { href: `/contact?solution=${slug}`, label: "Diskusikan brief studio" } : undefined;
  const guide = roomGuides[slug];
  const defaults = solutionDefaults[slug];
  const copy = (value: string) => meeting ? meetingRoomCopy(value) : value;
  const name = solution.name ?? slug;
  const tags = solution.tags ?? [];

  const [products, articles] = await Promise.all([
    getSolutionProducts(slug),
    getSolutionArticles(slug, tags),
  ]);

  const sections = (solution.sections ?? []) as Section[];
  const findSection = (type: string) => sections.find((s) => s.type === type);
  const pain = findSection("pain_points");
  const system = findSection("system_copy");
  const scope = findSection("scope_pillar");
  const cta = findSection("cta");

  const asList = (items: unknown): ListItem[] => (Array.isArray(items) ? (items as ListItem[]) : []);
  const stages = (Array.isArray(solution.signal_chain) ? solution.signal_chain : []) as SignalStage[];
  const cmsLabels: string[] = Array.isArray(solution.hero_annotations)
    ? solution.hero_annotations.flatMap(item => {
        const label = item && typeof item === "object" && "label" in item ? item.label : null;
        return typeof label === "string" && label.trim() ? [label.trim()] : [];
      })
    : [];
  const useImageDefaults = meeting
    ? cmsLabels.join("|") === "ONE-TOUCH JOIN|PICKUP 4.5M|CERT: TEAMS/ZOOM/MEET"
    : !!guide && (!cmsLabels.length || matchesDefault(cmsLabels, defaults?.annotations));
  const annotations = solutionImageAnnotations(homepageSolutionConcept(solution)?.asset, cmsLabels, useImageDefaults);

  const cmsPain = asList(pain?.items);
  const painItems = guide && isTemplateList(pain, defaults?.pain)
    ? guide.views.map(view => ({ title: view.problem, body: view.consequence, photo: view.problemPhoto ?? view.photo }))
    : cmsPain.map(item => {
        const stockId = item.image_url?.match(/^https:\/\/images\.pexels\.com\/photos\/(\d+)\//)?.[1];
        return meeting && stockId ? { ...item, photo: meetingProblemPhotos[stockId] } : item;
      });
  const scopeItems = guide && isTemplateList(scope, defaults?.scope)
    ? guide.scope.map(([title, description]) => ({ title, description }))
    : asList(scope?.items).map(p => ({ ...p, title: p.title && copy(p.title), description: p.description && copy(p.description) }));
  const defaultSystem = guide && matchesDefault([
    system?.heading, system?.body ?? "", stages.map(s => [s.label, s.sublabel ?? "", s.annotation ?? ""]),
  ], defaults?.system);
  const showSystem = Boolean(system || stages.length) && !defaultSystem &&
    !(meeting && isDefaultMeetingSystem(system, stages));
  let beat = 0;
  const hasPain = painItems.some(item => Boolean(item.title));
  const painEyebrow = hasPain ? `${String(++beat).padStart(2, "0")} — PROBLEM` : "";
  const systemEyebrow = showSystem ? `${String(++beat).padStart(2, "0")} — SYSTEM` : "";
  const scopeEyebrow = scope ? `${String(++beat).padStart(2, "0")} — SCOPE OF WORK` : "";

  const heroHeadline = solution.hero_headline ?? solution.value_prop ?? name;
  const heroSubcopy = solution.hero_subcopy ?? (solution.hero_headline ? solution.value_prop : null);

  const jsonLd = [
    serviceNode({
      name,
      description: solutionDescription(slug, solution.seo_description ?? solution.value_prop ?? undefined),
      path: `/solutions/${slug}`,
    }),
    breadcrumbNode([
      { name: "Home", path: "/" },
      { name: "Solutions", path: "/solutions" },
      { name, path: `/solutions/${slug}` },
    ]),
  ];

  return (
    <>
      <JsonLd data={jsonLd} />

      <div className="container pt-8 md:pt-10">
        <Breadcrumb
          items={[
            { name: "Home", href: "/" },
            { name: "Solutions", href: "/solutions" },
            { name },
          ]}
        />
      </div>

      <SolutionHero
        name={name}
        headline={guide && (!solution.hero_headline || heroHeadline === defaults?.headline) ? guide.headline : copy(heroHeadline)}
        subcopy={guide && (!heroSubcopy || heroSubcopy === defaults?.intro) ? guide.intro : heroSubcopy && copy(heroSubcopy)}
        waMessage={solution.wa_message}
        image={{
          slug,
          hero_image_path: solution.hero_image_path,
          hero_image_url_ext: solution.hero_image_url_ext,
          hero_image_alt: solution.hero_image_alt,
        }}
        annotations={annotations}
        formCta={studioBrief}
        hasProject={!!guide}
        hasProducts={products.length > 0}
      />

      {hasPain ? (
        <PainPoints
          eyebrow={painEyebrow}
          heading={guide || meeting ? "Problem That We Solve" : pain?.heading ?? "Problem That We Solve"}
          items={painItems}
        />
      ) : null}

      {meeting && <MeetingRoomProject />}
      {meeting && <MeetingRoomSignal />}
      {guide && (studio ? <BroadcastStudioContent guide={guide} /> : <SolutionProject guide={guide} />)}

      {showSystem ? (
        <SystemDesign
          eyebrow={systemEyebrow}
          heading={system?.heading ?? "The system we design"}
          body={system?.body}
          stages={stages}
        />
      ) : null}

      {scopeItems.length > 0 ? (
        <ScopePillars
          eyebrow={meeting || guide ? "Lingkup pekerjaan" : scopeEyebrow}
          heading={guide && (!scope?.heading || scope.heading === "Scope of Work") ? "Apa yang ACTA siapkan untuk ruang Anda?" : copy(scope?.heading ?? "Scope of Work")}
          items={scopeItems}
        />
      ) : null}

      <RelatedProducts
        products={products}
        categorySlug={solution.related_category_slugs?.[0] ?? null}
        heading={meeting ? "Perangkat untuk ruang rapat" : guide ? "Perangkat terkait" : undefined}
      />

      <RelatedArticles articles={articles} />

      <SolutionCta
        heading={guide && (!cta?.heading || cta.heading === defaults?.cta) ? guide.question : copy(cta?.heading ?? "Tell us what you need — we'll design the system.")}
        solutionName={name}
        solutionSlug={slug}
        waMessage={solution.wa_message}
        formLabel={studioBrief?.label}
        briefDescription={studioBrief ? "Ceritakan format acara, jumlah pengisi acara, dan target produksi agar tim ACTA bisa memetakan kebutuhan studio Anda." : undefined}
      />
    </>
  );
}
