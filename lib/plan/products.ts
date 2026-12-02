import type { Entity, EntityKind } from "./model";

// Version 1 is pinned to the source ledger in docs/plan/PRODUCT-BENCHMARKS.md.
// Keep released entries reproducible; introduce a new version for revised optics, geometry or assumptions.
export type ProductProfile = {
  id: string;
  kind: EntityKind;
  name: string;
  catalogUrl: string;
  sourceUrl: string;
  mode: string;
  limitations: string;
  fixed: Readonly<Record<string, string | number>>;
  body: { width: number; height: number; depth: number };
};
const catalog = "https://www.actainstalasiaudiovisual.com/products/";
export const DRIVE = "telycam-drive-se-hdmi";
export const TCC = "sennheiser-tcc2-white";
export const WAF = "samsung-wa75f";
const angle = (deg: number) => (deg * Math.PI) / 180;
export const driveLens = {
  wide: { horizontal: angle(60), vertical: angle(34.14) },
  tele: { horizontal: angle(3.2), vertical: angle(1.12) },
};
export function driveZoomMode(z: number) {
  return z === 1 ? "wide" : z === 20 ? "tele" : "intermediate";
}
/** Interpolate the two focal scales on each axis independently. Interior stops are estimates. */
export function driveOptics(zoom: number) {
  if (zoom === 1) return driveLens.wide;
  if (zoom === 20) return driveLens.tele;
  const blend = (wide: number, tele: number) => {
    const w = 1 / Math.tan(wide / 2), t = 1 / Math.tan(tele / 2);
    return 2 * Math.atan(1 / (w + (zoom - 1) / 19 * (t - w)));
  };
  return { horizontal: blend(driveLens.wide.horizontal, driveLens.tele.horizontal), vertical: blend(driveLens.wide.vertical, driveLens.tele.vertical) };
}

export const tccRange = { ideal: 4, max: 5, min: 0.5, minFloor: 2.5 };
export const wafPixelM = 0.0004296;
export const driveMinimumWorkingDistance = 1;
const products: readonly ProductProfile[] = [
  {
    id: DRIVE,
    kind: "camera",
    name: "Telycam Drive+ SE HDMI",
    catalogUrl: catalog + "telycam-drivese",
    sourceUrl: "https://telycam.com/drive-se.html",
    mode: "TLC-300-IP-20(NDI)-SE-HDMI · 1920 × 1080 · optik 20×. Pan ±170° · tilt −30° hingga +90°.",
    limitations:
      "Sudut horizontal dan vertikal mengikuti tabel optik pabrikan. Pusat lensa diperkirakan di tengah muka perangkat. Fokus dan posisi mekanis perlu diperiksa pada unit.",
    fixed: { hFov: driveLens.wide.horizontal, aspect: 16 / 9 },
    body: { width: 0.19, height: 0.173, depth: 0.22 },
  },
  {
    id: TCC,
    kind: "ceilingMic",
    name: "Sennheiser TeamConnect Ceiling 2 White",
    catalogUrl: catalog + "sennheiser-teamconnect-ceiling-2-white",
    sourceUrl:
      "https://docs.cloud.sennheiser.com/en-us/tc-ceiling-2/planning.html",
    mode: "507488 · panel putih, 28 kapsul · pemasangan langsung di bawah plafon.",
    limitations:
      "Jarak dari tengah kisi ke pembicara menjadi acuan geometri. Tinggi mulut dapat disesuaikan dengan posisi duduk atau berdiri. Kebisingan, arah berkas dan kejelasan ucapan perlu diperiksa di ruang.",
    fixed: { maxTalkerDistance: tccRange.max },
    body: { width: 0.59, height: 0.043, depth: 0.59 },
  },
  {
    id: WAF,
    kind: "display",
    name: "Samsung WA75F",
    catalogUrl: catalog + "samsung-wa75f",
    sourceUrl:
      "https://www.samsung.com/sg/business/smart-signage/interactive-display/interactive-display-waf-lh75wafwlgcxxs/",
    mode: "LH75WAFWLGCXXS · panel kelas 75″ · 3840 × 2160 native, 16:9.",
    limitations:
      "Ukuran gambar aktif dihitung dari jarak antarpiksel. Acuan pandang bergantung pada ukuran konten, resolusi masukan dan kondisi ruang. Profil memakai masukan native.",
    fixed: { diagonalIn: 75, aspect: "16x9", resolution: 2160 },
    body: { width: 1.7165, height: 1.0319, depth: 0.0877 },
  },
];
export const productProfiles = (kind: EntityKind): readonly ProductProfile[] =>
  products.filter((p) => p.kind === kind);
export function productProfile(
  e: Pick<Entity, "kind" | "profileId" | "params" | "ptz">,
): ProductProfile | undefined {
  const profile = products.find(
    (p) => p.id === e.profileId && p.kind === e.kind,
  );
  if (profile?.id === DRIVE && e.params.zoomMode === "intermediate" && e.ptz) {
    return {
      ...profile,
      fixed: { ...profile.fixed, hFov: driveOptics(e.ptz.zoom).horizontal },
      limitations: "FoV pada zoom antara 1× dan 20× adalah estimasi dari dua titik optik pabrikan. Lakukan kalibrasi untuk framing presisi.",
    };
  }
  if (profile?.id === DRIVE && e.params.zoomMode === "tele") {
    return {
      ...profile,
      fixed: { ...profile.fixed, hFov: driveLens.tele.horizontal },
      limitations:
        "Pada tele, tabel pabrikan memberi diagonal 2,27° yang lebih kecil dari horizontal 3,2°. Model memakai sudut H/V terpisah. Kalibrasi framing tele pada unit diperlukan.",
    };
  }
  return profile;
}
