import { SolutionImage, type SolutionImageSource } from "./SolutionImage";
import { homepageSolutionConcept } from "@/lib/homepage-solution-imagery";
import type { HeroAnnotation } from "@/lib/solution-image-annotations";
import styles from "./SolutionHero.module.css";
import { WhatsAppCTA } from "@/components/shared/WhatsAppCTA";
import { TrackedLink } from "@/components/shared/TrackedLink";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SolutionHero({
  name,
  headline,
  subcopy,
  waMessage,
  image,
  annotations,
  formCta,
  hasProducts = true,
  hasProject = false,
}: {
  name: string;
  headline: string;
  subcopy?: string | null;
  waMessage?: string | null;
  image: SolutionImageSource;
  annotations: HeroAnnotation[];
  formCta?: { href: string; label: string };
  hasProducts?: boolean;
  hasProject?: boolean;
}) {
  const meeting = image.slug === "smart-meeting-room";
  const split = meeting || hasProject;
  const concept = homepageSolutionConcept(image);
  const hasImage = !!(concept || image.hero_image_path || image.hero_image_url_ext);
  const notes = annotations.filter(annotation => !annotation.pin);

  return (
    <section className={cn("container pb-compact pt-6", split && "grid items-center gap-8 pb-14 lg:min-h-[calc(100svh-8rem)] lg:grid-cols-[0.85fr_1.15fr] lg:gap-14 lg:pb-20 lg:pt-10")}>
      <div>
        <p className="mono-label text-accent-text">{split ? name : `SOLUTION — ${name.toUpperCase()}`}</p>
        <h1 className="display-xl mt-4 max-w-[22ch] text-balance">{headline}</h1>
        {subcopy ? (
          <p className="body-lg mt-5 max-w-[58ch] text-muted-foreground">{subcopy}</p>
        ) : null}

        <div className="mt-7 flex flex-wrap items-center gap-3">
          {formCta ? (
            <TrackedLink
              href={formCta.href}
              ctaId="solution_hero_form"
              location={`solution_${image.slug}`}
              className={buttonVariants({ size: "lg" })}
            >
              {formCta.label}
            </TrackedLink>
          ) : (
            <WhatsAppCTA
              context="solution"
              name={name}
              message={waMessage ?? undefined}
              label={meeting ? "Diskusikan ruang rapat" : "Minta Penawaran"}
              emphasis="orbit"
              size="lg"
            />
          )}
          {split ? (
            <a href={meeting ? "#proyek-triputra" : "#proyek-acta"} className="inline-flex min-h-11 items-center px-2 text-sm font-medium underline decoration-border underline-offset-4 hover:decoration-current">
              {meeting ? "Lihat proyek Triputra" : formCta ? "Lihat dokumentasi proyek" : "Lihat penerapan sistem"}
            </a>
          ) : hasProducts ? (
            <a href="#produk-terkait" className={cn(buttonVariants({ variant: "secondary", size: "lg" }))}>
              Lihat Produk Terkait
            </a>
          ) : null}
        </div>
      </div>
      {hasImage ? (
        <figure className={cn("min-w-0", !split && "mt-10")}>
          <div className={cn(
            styles.frame, "relative overflow-hidden bg-muted",
            split ? "rounded-lg" : "rounded-[26px]",
            concept || split ? "aspect-video" : "aspect-[16/11] md:aspect-[2/1]",
          )}>
            <SolutionImage
              solution={image}
              fallbackAlt={image.hero_image_alt ?? name}
              priority
              sizes={split ? "(min-width: 1024px) 54vw, 100vw" : "(min-width: 1400px) 1352px, 100vw"}
              className={concept ? "object-contain" : "object-cover"}
            />
            {annotations.map(({ label, pin }, index) => {
              if (!pin) return null;
              const [x, y] = pin.target;
              const [cx, cy] = pin.caption;
              return (
                <div key={label} className={styles.callout} style={{ animationDelay: `${index * 100}ms` }}>
                  <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className={styles.leader}>
                    <line x1={cx} y1={cy} x2={x} y2={y} vectorEffect="non-scaling-stroke" />
                  </svg>
                  <span aria-hidden="true" className={styles.pin} style={{ left: `${x}%`, top: `${y}%` }} />
                  <span className={styles.label} style={{ left: `${cx}%`, top: `${cy}%` }}>{label}</span>
                </div>
              );
            })}
          </div>
          {notes.length > 0 && (
            <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              {notes.map(({ label }) => <span key={label}>{label}</span>)}
            </figcaption>
          )}
        </figure>
      ) : null}
    </section>
  );
}
