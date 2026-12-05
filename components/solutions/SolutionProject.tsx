import { SignalChainDiagram } from "@/components/shared/SignalChainDiagram";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { RoomGuide } from "@/lib/solution-projects";

export function SolutionProject({ guide }: { guide: RoomGuide }) {
  return (
    <section id="proyek-acta" aria-labelledby="proyek-title" className="container scroll-mt-16 py-section">
      <p className="mono-label text-accent-text">Penerapan di proyek ACTA</p>
      <h2 id="proyek-title" className="display-lg mt-4 max-w-[30ch] text-balance">{guide.projectTitle}</h2>
      <Tabs defaultValue={guide.views[0].tab} className="mt-6">
        <TabsList aria-label="Pilih penerapan sistem" className="h-auto max-w-full flex-wrap justify-start">
          {guide.views.map(view => (
            <TabsTrigger key={view.tab} value={view.tab} className="min-h-11 px-3 sm:px-5">{view.tab}</TabsTrigger>
          ))}
        </TabsList>
        {guide.views.map(view => (
          <TabsContent key={view.tab} value={view.tab} className="mt-6 border-t border-border pt-6">
            <div className="grid items-center gap-6 md:grid-cols-2 lg:gap-12">
              <div className="overflow-hidden rounded-lg bg-muted">
                {/* Local, pre-encoded WebP variants retain the photographer's framing. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={view.photo.src} srcSet={view.photo.srcSet} sizes="(min-width: 1400px) 650px, (min-width: 768px) 48vw, 100vw"
                  alt={view.photo.alt} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-contain" />
              </div>
              <div>
                <p className="mono-label leading-relaxed text-accent-text">{view.credit}</p>
                <h3 className="display-md mt-3 max-w-[25ch] text-balance">{view.title}</h3>
                <p className="body-md mt-4 max-w-[52ch] text-muted-foreground">{view.detail}</p>
              </div>
            </div>
            {view.stages?.length ? (
              <SignalChainDiagram className="mx-px mt-8" stages={view.stages.map(([label, sublabel]) => ({ label, sublabel }))} />
            ) : null}
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}
