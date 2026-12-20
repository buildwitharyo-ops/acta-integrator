import { ArrowDownRight, ArrowRight, ArrowUp } from "lucide-react";
import Link from "next/link";
import { formatLabel, materials, materialHref, sections, type LearnSectionId } from "@/lib/learn/studio";
import { CollectionPreview } from "./CollectionPreview";
import { SavedMaterials } from "./SavedMaterials";
import styles from "./hub.module.css";

const labs = {
  hybrid: { href: "/learn/lab/video-hybrid", label: "Buka lab video hybrid" },
  matrix: { href: "/learn/lab/ruang-berpartisi", label: "Buka lab ruang berpartisi" },
} as const;

// These images introduce collections, never the fictional installations within them.
const scenes = {
  guides: "/images/home-results/ronald-capital-1040.webp",
  projects: "/images/solution-projects/noice-studio-1040.webp",
  academy: "/images/learn/hybrid/dual-right.webp",
  "field-notes": "/images/solution-projects/ifgf-operator-1040.webp",
} satisfies Record<LearnSectionId, string>;

const collections = sections.map(section => ({
  ...section, items: materials.filter(item => item.category === section.id),
}));

export function StudioHero({ children }: { children: React.ReactNode }) {
  return (
    <section className={styles.hero}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/learn/av-regie-1672.webp"
        srcSet="/images/learn/av-regie-1040.webp 1040w, /images/learn/av-regie-1672.webp 1672w"
        sizes="(max-width: 1040px) 1040px, 100vw"
        alt="Ilustrasi meja audio dan kamera yang menghadap panggung ruang serbaguna"
        width={1672} height={941} fetchPriority="high" className={styles.photo}
      />
      <div className={`container ${styles.heroGrid}`}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>ACTA Learn</p>
          <h1>Belajar <span>sistem AV</span></h1>
          <p className={styles.lead}>Coba {materials.length} materi interaktif, dari memilih mikrofon sampai mengatasi gema saat rapat.</p>
          <div className={styles.search}>{children}<noscript><a href="#segmen">Pilih segmen</a></noscript></div>
        </div>
        <nav id="segmen" tabIndex={-1} className={styles.segmentNav} aria-label="Segmen ACTA Learn">
          <ul className={styles.grid}>
            {collections.map(section => (
              <li key={section.id}>
                <a href={`#${section.id}`} className={styles.choice}>
                  <span className={styles.number} aria-hidden="true">{section.items.length} materi<ArrowDownRight size={19}/></span>
                  <strong>{section.label}</strong>
                  <small>{section.name}</small>
                </a>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={scenes[section.id]} alt="" width="1040" height="585" fetchPriority="low" className={styles.reveal}/>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}

export function StudioCatalog() {
  return (
    <section id="pustaka" aria-labelledby="pustaka-title" className={`container scroll-mt-24 ${styles.library}`}>
      <h2 id="pustaka-title" className="sr-only">Pustaka AV</h2>
      <div id="modules" className={styles.collections}>
        {collections.map(section => (
          <section key={section.id} id={section.id} tabIndex={-1} aria-labelledby={`pustaka-${section.id}`} className={styles.collection}>
            <header>
              <div className={styles.heading}>
                <p>{section.label} · {section.items.length} materi</p>
                <a href="#segmen">Semua segmen <ArrowUp size={14} aria-hidden="true" /></a>
              </div>
              <h3 id={`pustaka-${section.id}`}>{section.name}</h3>
              <p>{section.description}</p>
              <CollectionPreview section={section.id} />
            </header>
            <ol className={styles.list}>
              {section.items.map((item, i) => {
                const lab = item.key === "hybrid" || item.key === "matrix" ? labs[item.key] : null;
                return (
                  <li key={item.id}>
                    <Link href={materialHref(item.slug)} className={styles.item}>
                      <span aria-hidden="true" className={styles.seq}>0{i + 1}</span>
                      <span>
                        {section.id === "projects" && <small>{formatLabel(item.key)}</small>}
                        <strong>{item.title}</strong>
                        <span className={styles.note}>{item.description}</span>
                      </span>
                      <ArrowRight className={styles.arrow} size={19} aria-hidden="true" />
                    </Link>
                    {lab && <Link href={lab.href} className={styles.lab}>{lab.label} <span aria-hidden="true">→</span></Link>}
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
      <SavedMaterials />
    </section>
  );
}
