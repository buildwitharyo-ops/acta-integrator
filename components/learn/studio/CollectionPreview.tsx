import { triputra, type LearnSectionId } from "@/lib/learn/studio";
import { roomPresets } from "@/lib/learn/studio-simulation";
import projection from "@/public/images/learn/hybrid/projection.json";
import { MatrixDisplay } from "./MatrixDisplay";
import s from "./hub.module.css";

const previews = {
  guides: {
    title: "Bandingkan susunan layar rapat",
    choices: [
      ["Satu layar", "Slide dan video peserta berbagi satu layar."],
      ["Dua layar", "Slide di kiri dan video peserta di kanan."],
    ],
  },
  projects: {
    title: "Lihat dokumentasi Triputra",
    choices: [
      ["Ruang Triputra", triputra.views[1]!.photo.alt],
      ["Panel kontrol", triputra.views[0]!.photo.alt],
    ],
  },
  academy: {
    title: "Coba preset video tiga ruang",
    choices: [
      ["Terpisah", "Layar 1, 2, dan 3 menampilkan A, B, dan C."],
      ["Gabung 1 + 2", "Layar 1 dan 2 menampilkan A. Layar 3 tetap menampilkan C."],
    ],
  },
  "field-notes": {
    title: "Cek siapa yang bisa melihat catatan pembicara",
    choices: [
      ["Laptop presenter", "Presenter melihat slide dan catatan untuk memulai demo."],
      ["Layar peserta", "Peserta hanya melihat slide. Catatan tetap pribadi."],
    ],
  },
} as const;

// Use the lab's exported projection so content stays on the screens at every width.
function Meeting({ dual }: { dual: boolean }) {
  const view = dual ? "dual-right" : "single-right";
  const screen = projection[view];
  function plane(points: number[][]) {
    const [[x,y],[right,bottom],left] = points as [[number,number],[number,number],[number,number]];
    return `matrix(${(right-x)/320} ${(bottom-y)/320} 0 ${(left[1]-y)/180} ${x} ${y})`;
  }
  return (
    <svg viewBox="220 48 820 520" aria-hidden="true">
      <image href={`/images/learn/hybrid/${view}.webp`} width="1200" height="800" />
      <g transform={plane(screen.local)}>
        <rect width="320" height="180" fill="#16262b"/>
        <g transform={dual ? undefined : "translate(0 30) scale(.65)"}>
          <rect width="320" height="180" fill="#fff2db"/>
          <path d="M20 23h165v14H20z" fill="#46362e"/>
          {[41,69,56,94,85,104].map((h,i) =>
            <rect key={i} x={21+47*i} y={162-h} width="34" height={h} fill="#a65418"/>)}
        </g>
      </g>
      <g transform={"people" in screen ? plane(screen.people) : plane(screen.local) + " translate(210 59) scale(.34)"}>
        {["#527d8b","#966748","#367169","#526279"].map((fill,i) =>
          <g key={fill} transform={`translate(${i%2*160} ${i<2 ? 0 : 90})`}>
            <rect width="157" height="87" fill={fill}/>
            <circle cx="79" cy="32" r="19" fill="#fff6df"/>
            <path d="M44 87a35 35 0 0 1 70 0" fill="#fff6df"/>
          </g>)}
      </g>
    </svg>
  );
}

function Scene({ section, second }: { section: LearnSectionId; second: boolean }) {
  switch (section) {
    case "guides":
      return <Meeting dual={second} />;
    case "projects": {
      const photo = triputra.views[second ? 0 : 1]!.photo;
      // eslint-disable-next-line @next/next/no-img-element
      return <img src={photo.src} srcSet={photo.srcSet} sizes="(max-width: 830px) 96vw, 38vw" alt="" loading="lazy" />;
    }
    case "academy": {
      const layout = second ? "pair" : "separate";
      return (
        <svg viewBox="0 0 1600 800" aria-hidden="true">
          <image href={`/images/learn/matrix/${layout}.webp`} width="1600" height="800"/>
          {roomPresets[layout].map((signal,index) => <MatrixDisplay key={index} signal={signal} index={index}/>)}
        </svg>
      );
    }
    case "field-notes":
      return (
        <div className={s.presentation}>
          <div className={s.slide}>Demo produk</div>
          {!second && <div className={s.notes}><b>Catatan pribadi</b>Tunggu aba-aba operator sebelum mulai demo.</div>}
        </div>
      );
  }
}

// Native radio controls keep the comparisons usable before hydration and without JS.
export function CollectionPreview({ section }: { section: LearnSectionId }) {
  const { title, choices } = previews[section];
  return (
    <fieldset className={s.preview}>
      <legend className="sr-only">{title}</legend>
      {choices.map(([label, description], i) => (
        <label key={label}>
          <input type="radio" name={`preview-${section}`} value={i} defaultChecked={i === 0}
            aria-describedby={`image-${section}-${i}`} />
          <span>{label}</span>
          <span id={`image-${section}-${i}`} hidden>{description}</span>
        </label>
      ))}
      <div className={s.stage} aria-hidden="true">
        <Scene section={section} second={false} />
        <Scene section={section} second />
      </div>
    </fieldset>
  );
}
