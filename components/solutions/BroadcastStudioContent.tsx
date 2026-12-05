import { SignalChainDiagram, type SignalStage } from "@/components/shared/SignalChainDiagram";
import type { RoomGuide } from "@/lib/solution-projects";

const audio: SignalStage[] = [
  { label: "Mikrofon", sublabel: "Setiap pembawa acara dan tamu masuk ke kanal audio tersendiri." },
  { label: "Mixer audio", sublabel: "Operator mengatur level tiap kanal dan mendengarkan campuran melalui headphone." },
  { label: "Audio program", sublabel: "Campuran final masuk ke video switcher dan disinkronkan dengan gambar." },
];

const video: SignalStage[] = [
  { label: "Kamera studio", sublabel: "Sudut lebar dan gambar dekat dikirim ke video switcher melalui HDMI atau SDI." },
  { label: "Video switcher", sublabel: "Operator memeriksa semua sumber pada monitor multiview dan memilih gambar yang akan tayang." },
  { label: "Keluaran program", sublabel: "Switcher mengirim gambar pilihan bersama audio program ke perekam atau encoder." },
];

export function BroadcastStudioContent({ guide }: { guide: RoomGuide }) {
  return (
    <>
      <section id="proyek-acta" aria-labelledby="proyek-studio-title" className="container scroll-mt-16 py-section">
        <h2 id="proyek-studio-title" className="display-lg max-w-[27ch] text-balance">{guide.projectTitle}</h2>
        <div className="mt-7 grid gap-6 md:grid-cols-2 lg:gap-10">
          {guide.views.map((view) => (
            <article key={view.title} className="min-w-0 border-t border-border pt-5">
              <figure>
                <div className="overflow-hidden rounded-lg bg-muted">
                  {/* The responsive WebP variants are already part of the project archive. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={view.photo.src}
                    srcSet={view.photo.srcSet}
                    sizes="(min-width: 1400px) 640px, (min-width: 768px) 47vw, 100vw"
                    alt={view.photo.alt}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/10] w-full object-contain"
                  />
                </div>
                <figcaption className="body-sm mt-2 text-muted-foreground">{view.credit}</figcaption>
              </figure>
              <div className="mt-5">
                <p className="mono-label text-accent-text">{view.tab}</p>
                <h3 className="display-md mt-2">{view.title}</h3>
                <p className="body-md mt-3 max-w-[60ch] text-muted-foreground">{view.detail}</p>
                {view.source ? (
                  <a href={view.source.href} className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-accent-text underline underline-offset-4 hover:decoration-2">
                    {view.source.label}
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="alur-sinyal-studio" aria-labelledby="alur-studio-title" className="container scroll-mt-16 py-section">
        <div className="dark rounded-[26px] bg-background px-5 py-10 text-foreground sm:px-9 lg:px-12 lg:py-14">
          <h2 id="alur-studio-title" className="display-lg text-balance">Contoh alur sinyal studio</h2>
          <p className="body-md mt-4 max-w-[68ch] text-muted-foreground">
            Dalam contoh podcast multikamera ini, mikrofon dan kamera punya jalur masing-masing. Gambar dan suara bertemu di keluaran program yang bisa direkam dan disiarkan.
          </p>
          <div className="mt-8 space-y-8">
            <div>
              <h3 className="heading-md">Jalur audio</h3>
              <SignalChainDiagram stages={audio} className="mt-4" />
            </div>
            <div>
              <h3 className="heading-md">Jalur video</h3>
              <SignalChainDiagram stages={video} className="mt-4" />
            </div>
          </div>
          <dl className="mt-8 grid gap-5 border-t border-border pt-6 sm:grid-cols-2">
            <div>
              <dt className="heading-md">Rekaman</dt>
              <dd className="body-sm mt-2 text-muted-foreground">Perekam menyimpan program untuk ditinjau atau diedit setelah sesi.</dd>
            </div>
            <div>
              <dt className="heading-md">Siaran langsung</dt>
              <dd className="body-sm mt-2 text-muted-foreground">Encoder menerima program dan mengirimkannya ke platform siaran.</dd>
            </div>
          </dl>
          <p className="body-sm mt-6 max-w-[70ch] text-muted-foreground">
            Sebelum produksi, putar ulang rekaman percobaan untuk memeriksa level suara, perpindahan kamera, dan sinkronisasi suara dengan gambar.
          </p>
        </div>
      </section>
    </>
  );
}
