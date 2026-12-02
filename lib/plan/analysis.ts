import {
  aspectRatio,
  fitRatio,
  fitMode,
  diagonalInFromHeight,
  imageHeightFromDistance,
  maxDistanceFromImageHeight,
  COMMERCIAL_PANEL_SIZES_IN,
  type AspectId,
  type ElementHeightPercent,
  type VerticalResolution,
  type ViewingModel,
} from "@/components/learn/alat/ukuran-layar/calc";
import {
  dimensions,
  displayImageSize,
  cameraPtz,
  horizontalFov,
  productProfile,
  opticalOrigin,
  degrees,
  verticalFov,
  type RoomDocument,
  type Entity,
} from "./model";

import {
  CD_M2_PER_FL,
  FL_TARGETS,
  deriveScreen,
  footLamberts,
  type AmbientLevel,
  type AspectRatioId,
} from "@/components/learn/alat/throw-distance-proyektor/calc";
import {
  inCamera,
  audioRadius,
  projectionGeometry,
  cameraFrame,
  microphoneGeometry,
} from "./geometry";
import {
  DRIVE,
  WAF,
  TCC,
  driveMinimumWorkingDistance,
  tccRange,
} from "./products";
import { roomAcoustics } from "./acoustics";
export {
  inCamera,
  audioRadius,
  projectionGeometry,
  cameraCorners,
} from "./geometry";

export type Section =
  | "display"
  | "camera"
  | "projection"
  | "acoustics"
  | "microphone"
  | "speaker";
export type Finding = {
  section: Section;
  entityId?: string;
  title: string;
  status: "evaluated" | "not-evaluated";
  metrics: { label: string; value: string }[];
  warnings: string[];
  method: string;
  assumptions: string;
};
const formats = [0, 1, 2, 3].map(
  (maximumFractionDigits) =>
    new Intl.NumberFormat("id-ID", { maximumFractionDigits }),
);
const fmt = (n: number, dp = 2) => formats[dp]!.format(n);
const metric = (label: string, value: string) => ({ label, value });
const absent = (
  section: Section,
  title: string,
  message: string,
  method: string,
): Finding => ({
  section,
  title,
  status: "not-evaluated",
  metrics: [],
  warnings: [],
  method,
  assumptions: message,
});
export function displayFinding(doc: RoomDocument, e: Entity): Finding {
  const p = e.params,
    hardware = p.aspect as AspectId,
    content = p.contentAspect as AspectId,
    size = dimensions(e);
  const center = opticalOrigin(e),
    fit = fitRatio(hardware, content),
    activeH = displayImageSize(e).height * fit,
    activeW = activeH * aspectRatio(content);
  const model = {
    model: p.model as ViewingModel,
    elementHeightPercent: p.elementHeight as ElementHeightPercent,
    verticalResolution: p.resolution as VerticalResolution,
  };
  const seats = doc.entities.filter((el) => el.kind === "chair");
  const frontSeats = seats.filter((chair) => chair.z > center.z);
  if (!frontSeats.length)
    return {
      section: "display",
      entityId: e.id,
      title: "Viewing geometry",
      status: "not-evaluated",
      metrics: [],
      warnings: ["Tidak ada kursi di depan bidang gambar."],
      method: "Pandangan memerlukan tempat duduk di sisi depan layar.",
      assumptions: "Periksa kembali lokasi kursi dan layar.",
    };
  const distances = frontSeats.map((chair) =>
    Math.hypot(chair.x - center.x, chair.z - center.z),
  );
  const far = Math.max(...distances),
    near = Math.min(...distances),
    limit = maxDistanceFromImageHeight(activeH, model);
  const required = diagonalInFromHeight(
    imageHeightFromDistance(far, model) / fit,
    hardware,
  );
  const next = COMMERCIAL_PANEL_SIZES_IN.find((d) => d >= required);
  const top = e.y + size.height / 2,
    headroom = doc.room.height - top;
  const angles = distances.map((distance) =>
    degrees(Math.atan2(e.y + activeH / 2 - doc.room.eyeHeight, distance)),
  );
  const warnings: string[] = [];
  if (far > limit)
    warnings.push("Kursi terjauh melampaui jarak acuan untuk konten ini.");
  if (headroom < 0 || e.y - size.height / 2 < 0)
    warnings.push("Panel melewati batas lantai atau plafon.");
  if (seats.some((chair) => chair.z <= center.z))
    warnings.push(
      "Kursi di belakang bidang gambar dikecualikan dari jarak pandang.",
    );
  return {
    section: "display",
    entityId: e.id,
    title: "Viewing geometry",
    status: "evaluated",
    warnings,
    method:
      model.model === "adm"
        ? "ADM · FV = tinggi gambar × 3438 / resolusi vertikal."
        : "BDM · FV = 2 × tinggi elemen (%) × tinggi gambar.",
    assumptions:
      "Panduan ACTA dari metode era 2016. Jarak diukur di denah dari pusat layar ke kursi. Mata setinggi " +
      fmt(doc.room.eyeHeight) +
      " m. Sudut dan oklusi horizontal perlu ditinjau di lokasi. Kepatuhan DISCAS 2026 belum dinilai." +
      (e.profileId === WAF
        ? " Samsung WA75F memakai area aktif dari pitch 0,4296 mm dan posisi gambar diasumsikan di tengah kabinet. ADM memakai masukan 2160p native."
        : ""),
    metrics: [
      metric(
        "Panel",
        fmt(Number(p.diagonalIn)) + "″ · " + String(hardware).replace("x", ":"),
      ),
      metric(
        "Konten",
        String(content).replace("x", ":") + " · " + fitMode(hardware, content),
      ),
      metric(
        "Metode konten",
        model.model === "adm"
          ? String(model.verticalResolution) + " px vertikal"
          : String(model.elementHeightPercent) + "% tinggi gambar",
      ),
      metric("Gambar aktif", fmt(activeW) + " × " + fmt(activeH) + " m"),
      ...(e.profileId === WAF
        ? [
            metric(
              "Kabinet (L × T × D)",
              [size.width, size.height, size.depth]
                .map((v) => fmt(v, 3))
                .join(" × ") + " m",
            ),
          ]
        : []),
      metric(
        "Diagonal konten aktif",
        fmt(Math.hypot(activeW, activeH) / 0.0254, 1) + "″",
      ),
      metric("Acuan kursi dekat (1,5H)", fmt(1.5 * activeH) + " m"),
      metric("Kursi terdekat / terjauh", fmt(near) + " / " + fmt(far) + " m"),
      metric("Jarak acuan panel", fmt(limit) + " m"),
      metric("Diagonal untuk kursi terjauh", fmt(required, 1) + "″"),
      metric("Ukuran contoh berikutnya", next ? next + "″" : "Di atas 110″"),
      metric(
        "Bawah / atas panel",
        fmt(e.y - size.height / 2) + " / " + fmt(top) + " m",
      ),
      metric("Ruang ke plafon", fmt(headroom) + " m"),
      metric("Sudut atas maksimum", fmt(Math.max(...angles), 1) + "°"),
    ],
  };
}
function cameraFinding(doc: RoomDocument, e: Entity): Finding {
  const chairs = doc.entities.filter((el) => el.kind === "chair");
  const included = chairs.filter((seat) =>
    inCamera(e, { x: seat.x, y: doc.room.eyeHeight, z: seat.z }),
  );
  const profile = productProfile(e);
  const frame = cameraFrame(e, 3);
  const head = cameraPtz(e);
  const intermediate = e.profileId === DRIVE && head.zoom > 1 && head.zoom < 20;
  const origin = opticalOrigin(e);
  const outsideFocus = included.filter(
    (s) =>
      Math.hypot(
        s.x - origin.x,
        doc.room.eyeHeight - origin.y,
        s.z - origin.z,
      ) <
      driveMinimumWorkingDistance - 1e-9,
  );
  const warnings: string[] = [];
  if (included.length < chairs.length)
    warnings.push("Sebagian posisi mata berada di luar bidang pandang kamera.");
  if (e.profileId === DRIVE && outsideFocus.length)
    warnings.push(
      "Sebagian mata di dalam FoV lebih dekat dari jarak kerja minimum 1 m.",
    );
  if (e.profileId === DRIVE && e.params.zoomMode === "tele")
    warnings.push(
      "Kalibrasi tele diperlukan. Tabel optik mencatat diagonal 2,27° yang lebih kecil dari sudut horizontal 3,2°.",
    );
  return {
    section: "camera",
    entityId: e.id,
    title: "Camera field of view",
    status: "evaluated",
    method:
      e.profileId === DRIVE
        ? (intermediate ? "Sudut di antara wide dan tele diestimasi dari skala fokus kedua ujung lensa. " : "Sudut horizontal dan vertikal dari datasheet pabrikan. ") + "Lebar/tinggi bidang pada kedalaman d = 2d × tan(sudut/2)."
        : "Frustum pinhole dari pusat optik, yaw, pitch, FoV horizontal dan rasio sensor.",
    assumptions:
      (profile
        ? profile.name + ". " + profile.limitations
        : "Profil generik yang dapat diubah.") +
      " Asumsi mata " +
      fmt(doc.room.eyeHeight) +
      " m. Cakupan geometri belum memperhitungkan oklusi, detail wajah atau auto-framing.",
    warnings,
    metrics: [
      metric("Kursi dalam FoV", included.length + " / " + chairs.length),
      metric(
        "FoV horizontal / vertikal",
        fmt(degrees(horizontalFov(e)), e.profileId === DRIVE ? 2 : 1) +
          "° / " +
          fmt(degrees(verticalFov(e)), e.profileId === DRIVE ? 2 : 1) +
          "°",
      ),
      metric(
        "Rotasi / elevasi dudukan",
        fmt(degrees(e.yaw), 1) + "° / " + fmt(degrees(e.pitch), 1) + "°",
      ),
      metric("Pan / tilt kepala", fmt(degrees(head.pan), 1) + "° / " + fmt(degrees(head.tilt), 1) + "°"),
      ...(e.profileId === DRIVE ? [] : [metric("Zoom simulasi", fmt(head.zoom, 1) + "×")]),
      metric(
        e.profileId === DRIVE ? "Rasio keluaran" : "Rasio sensor",
        fmt(Number(e.params.aspect), 3) + ":1",
      ),
      ...(e.profileId === DRIVE
        ? [
            metric(
              "Zoom optik",
              intermediate ? fmt(head.zoom, 1) + "× · FoV estimasi" : head.zoom === 20 ? "Tele · 20×" : "Wide · 1×",
            ),
            metric(
              "Bidang pada 3 m",
              fmt(frame.width, 3) + " × " + fmt(frame.height, 3) + " m",
            ),
            metric(
              "Dalam FoV dan ≥ 1 m",
              `${included.length - outsideFocus.length} / ${chairs.length}`,
            ),
          ]
        : []),
    ],
  };
}
function projectionFinding(doc: RoomDocument, e: Entity): Finding {
  const geometry = projectionGeometry(doc, e);
  const method =
    "Sumbu optik tegak lurus bidang layar. Throw ratio = jarak optik / lebar gambar.";
  const assumptions =
    "Lensa generik dengan rentang dan target cahaya yang dapat diubah. Fluks merata, layar difus, tanpa lens shift, keystone atau pengukuran kontras. Cadangan output adalah pilihan desain.";
  if (!geometry || !geometry.supported)
    return {
      section: "projection",
      entityId: e.id,
      title: "Projection geometry",
      status: "not-evaluated",
      method,
      assumptions,
      metrics: [],
      warnings: [
        geometry
          ? "Geometri di luar model. Sejajarkan pusat optik dengan pusat layar dan arahkan proyektor tegak lurus ke layar."
          : "Pilih layar proyeksi untuk mengikat perangkat ini.",
      ],
    };
  const { screen, ratio, distance } = geometry,
    p = e.params,
    size = deriveScreen(
      dimensions(screen).width,
      screen.params.aspect as AspectRatioId,
    );
  const chosen = Number(p.throwRatio),
    output = Number(p.output) / 100,
    gain = Number(p.gain),
    lm = Number(p.lumens);
  const target = FL_TARGETS[p.ambient as AmbientLevel],
    rated = footLamberts(lm, size.areaFt2, gain),
    design = rated * output;
  const minLm = (target * size.areaFt2) / (gain * output);
  const inverse = deriveScreen(distance / chosen, size.aspect);
  const inverseFL = footLamberts(lm * output, inverse.areaFt2, gain);
  const warnings: string[] = [];
  if (!geometry.withinLensRange)
    warnings.push(
      "Rasio aktual berada di luar rentang lensa. Luminansi berikut bersyarat pada optik yang dapat mengisi layar.",
    );
  if (design < target)
    warnings.push(
      "Estimasi luminansi desain di bawah target cahaya sekitar yang dipilih.",
    );
  return {
    section: "projection",
    entityId: e.id,
    title: "Projection geometry",
    status: "evaluated",
    method,
    assumptions,
    warnings,
    metrics: [
      metric("Layar tujuan", screen.id),
      metric("Jarak optik aktual", fmt(distance) + " m"),
      metric(
        "Rasio aktual / rentang lensa",
        fmt(ratio, 3) +
          " / " +
          fmt(Number(p.minRatio)) +
          "–" +
          fmt(Number(p.maxRatio)),
      ),
      metric(
        "Gambar (lebar × tinggi)",
        fmt(size.widthM) + " × " + fmt(size.heightM) + " m",
      ),
      metric("Diagonal", fmt(size.diagonalInch, 1) + "″"),
      metric("Rasio desain", fmt(chosen)),
      metric("Jarak pada rasio desain", fmt(chosen * size.widthM) + " m"),
      metric("Lebar pada jarak aktual", fmt(distance / chosen) + " m"),
      ...(Math.abs(chosen - ratio) < 0.001
        ? []
        : [
            metric(
              "Jika memakai rasio desain",
              fmt(inverseFL) +
                " fL · " +
                fmt(inverseFL * CD_M2_PER_FL) +
                " cd/m² pada lebar " +
                fmt(inverse.widthM) +
                " m",
            ),
            metric(
              "Kebutuhan pada rasio desain",
              fmt(Math.ceil((target * inverse.areaFt2) / (gain * output)), 0) +
                " lm",
            ),
          ]),
      metric(
        "Lampu / gain / output tersisa",
        fmt(lm, 0) + " lm / " + fmt(gain) + " / " + fmt(output * 100) + "%",
      ),
      metric(
        "Luminansi nominal",
        fmt(rated) + " fL · " + fmt(rated * CD_M2_PER_FL) + " cd/m²",
      ),
      metric(
        "Luminansi desain",
        fmt(design) + " fL · " + fmt(design * CD_M2_PER_FL) + " cd/m²",
      ),
      metric("Selisih terhadap target", fmt(design - target) + " fL"),
      metric(
        "Target / kebutuhan nominal",
        fmt(target) + " fL / " + fmt(Math.ceil(minLm), 0) + " lm",
      ),
    ],
  };
}
function acousticsFinding(doc: RoomDocument): Finding {
  const result = roomAcoustics(doc);
  const target = doc.room.surfaces.targetSeconds;
  const common = {
    section: "acoustics" as const,
    title: "Dengung ruang",
    method: "Perkiraan dari ukuran ruang, material dan jumlah orang.",
  };
  if (!result || result.mean === null) {
    const wallArea = 2 * (doc.room.width + doc.room.depth) * doc.room.height;
    const message = !result
      ? `Luas kaca melebihi luas dinding. Masukkan paling banyak ${fmt(wallArea)} m² kaca.`
      : "Periksa material lantai, dinding dan plafon agar dengung dapat diperkirakan.";
    return { ...common, status: "not-evaluated", assumptions: "", warnings: [message], metrics: [] };
  }
  // Panel sizing responds to both speech bands. Their range keeps the limiting duration visible.
  const speech = result.bands.filter((band) => band.hz === 500 || band.hz === 1000);
  const times = speech.map((band) => band.selected!);
  const shortest = Math.min(...times), longest = Math.max(...times);
  const shortTime = fmt(shortest), longTime = fmt(longest);
  const duration = longest > target && longTime === fmt(target)
    ? `Sedikit di atas ${fmt(target)} detik`
    : (shortTime === longTime ? longTime : `${shortTime}–${longTime}`) + " detik";
  const treatment = result.treatment;
  const metrics = [
    metric("Perkiraan dengung", duration),
    metric("Target ruang", fmt(target) + " detik"),
  ];
  if (treatment !== null && treatment > 0) {
    // Round the initial area upward to a tenth of a square metre, within the available surface.
    const area = Math.min(Math.ceil(treatment * 10) / 10, result.available);
    metrics.push(metric("Perkiraan luas panel", fmt(area) + " m²"));
  }
  return {
    ...common, status: "evaluated", metrics,
    assumptions: treatment === null ? "" : treatment === 0
      ? "Perkiraan sudah sesuai target. Belum perlu tambahan panel penyerap."
      : "Untuk mempersingkat dengung, gunakan panel penyerap setebal 5 cm pada dinding atau plafon.",
    warnings: treatment === null
      ? ["Panel penyerap 5 cm pada permukaan yang tersedia belum cukup. Coba material yang lebih menyerap atau tinjau kembali target ruang."]
      : [],
  };
}
function tccFinding(doc: RoomDocument, e: Entity): Finding {
  const g = microphoneGeometry(doc, e)!;
  const chairs = doc.entities.filter((s) => s.kind === "chair");
  const distances = chairs.map((s) =>
    Math.hypot(s.x - g.origin.x, g.planeHeight - g.origin.y, s.z - g.origin.z),
  );
  const near = Math.min(...distances),
    far = Math.max(...distances);
  const inBand = (d: number, max: number) =>
    d >= tccRange.min - 1e-9 && d <= max + 1e-9;
  const ideal = distances.filter((d) => inBand(d, g.idealDistance)).length;
  const within = distances.filter((d) => inBand(d, g.maxDistance)).length;
  const warnings: string[] = [];
  if (g.clearance < tccRange.minFloor - 1e-9)
    warnings.push(
      "Bagian bawah mikrofon lebih rendah dari rekomendasi 2,5 m di atas lantai.",
    );
  if (g.planeHeight >= g.origin.y)
    warnings.push("Bidang mulut pembicara harus berada di bawah mikrofon.");
  if (near < tccRange.min - 1e-9)
    warnings.push("Pembicara terdekat kurang dari 0,5 m dari mikrofon.");
  else if (near < 1 - 1e-9)
    warnings.push(
      "Jika pembicara berdiri, periksa rekomendasi jarak minimum 1 m.",
    );
  if (far > g.maxDistance + 1e-9)
    warnings.push("Ada pembicara di luar batas jarak anjuran 5 m.");
  else if (far > g.idealDistance + 1e-9)
    warnings.push("Ada pembicara di antara jarak ideal 4 m dan batas 5 m.");
  return {
    section: "microphone",
    entityId: e.id,
    title: "Microphone pickup",
    status: g.validHeight ? "evaluated" : "not-evaluated",
    method:
      "Jarak langsung dari tengah kisi bawah ke mulut pada setiap posisi kursi. Radius horizontal = √(batas jarak² − beda tinggi²).",
    assumptions:
      "Sennheiser TeamConnect Ceiling 2 White dipasang langsung di bawah plafon. Panduan menyarankan maksimum ideal 4 m dan batas 5 m, minimum 0,5 m untuk duduk atau 1 m untuk berdiri. Edit tinggi mulut untuk skenario berdiri. Radius menunjukkan batas jarak. Pola beamforming aktual, penghalang, SNR, dengung dan kejelasan ucapan memerlukan pengukuran.",
    warnings,
    metrics: [
      ...(g.validHeight
        ? [
            metric(
              "Pembicara dalam jarak ideal",
              `${ideal} / ${chairs.length} · 0,5–4 m`,
            ),
            metric(
              "Pembicara dalam batas anjuran",
              `${within} / ${chairs.length} · 0,5–5 m`,
            ),
            metric(
              "Radius ideal / maksimum",
              fmt(g.idealRadius) + " / " + fmt(g.maxRadius) + " m",
            ),
          ]
        : []),
      metric(
        "Jarak pembicara terdekat / terjauh",
        fmt(near) + " / " + fmt(far) + " m",
      ),
      metric(
        "Tinggi kisi / mulut",
        fmt(g.clearance, 3) + " / " + fmt(g.planeHeight) + " m",
      ),
    ],
  };
}
function audioFinding(doc: RoomDocument, e: Entity): Finding {
  if (e.profileId === TCC) return tccFinding(doc, e);
  const speaker = e.kind === "speaker",
    r = audioRadius(doc, e),
    chairs = doc.entities.filter((el) => el.kind === "chair");
  if (speaker && opticalOrigin(e).y <= doc.room.eyeHeight)
    return {
      section: "speaker",
      entityId: e.id,
      title: "Speaker coverage",
      status: "not-evaluated",
      metrics: [],
      method: "Kerucut dispersi ke bidang telinga.",
      assumptions: "Speaker mengarah ke lantai.",
      warnings: ["Bidang telinga harus di bawah speaker."],
    };
  const inside = chairs.filter(
    (el) => Math.hypot(el.x - e.x, el.z - e.z) <= r + 1e-9,
  );
  return {
    section: speaker ? "speaker" : "microphone",
    entityId: e.id,
    title: speaker ? "Speaker coverage" : "Microphone pickup",
    status: "evaluated",
    warnings: [],
    method: speaker
      ? "Kerucut mengarah ke bawah. Radius = beda tinggi × tan(sudut dispersi/2)."
      : "Jarak horizontal setiap posisi peserta ke pusat ilustrasi pickup.",
    assumptions: speaker
      ? "Sudut nominal generik tanpa data frekuensi pabrikan. Cakupan geometri pada bidang dengar; SPL, keseragaman, fase dan respons ruangan perlu diperiksa."
      : "Radius horizontal ilustratif dapat diubah. Pembacaan ini tidak mengukur SNR, intelligibility, kebisingan atau jangkauan produk.",
    metrics: [
      metric("Kursi dalam cakupan", inside.length + " / " + chairs.length),
      metric("Radius pada bidang dengar", fmt(r) + " m"),
      metric("Tinggi bidang dengar", fmt(doc.room.eyeHeight) + " m"),
      ...(speaker
        ? [
            metric(
              "Sudut dispersi",
              fmt(degrees(Number(e.params.dispersion)), 1) + "°",
            ),
          ]
        : []),
    ],
  };
}
export function analyzeRoom(doc: RoomDocument): Finding[] {
  const families = [
    {
      section: "display",
      kinds: ["display"],
      title: "Viewing geometry",
      run: displayFinding,
    },
    {
      section: "camera",
      kinds: ["camera"],
      title: "Camera field of view",
      run: cameraFinding,
    },
    {
      section: "projection",
      kinds: ["projector"],
      title: "Projection geometry",
      run: projectionFinding,
    },
    {
      section: "microphone",
      kinds: ["tableMic", "ceilingMic"],
      title: "Microphone pickup",
      run: audioFinding,
    },
    {
      section: "speaker",
      kinds: ["speaker"],
      title: "Speaker coverage",
      run: audioFinding,
    },
  ] as const;
  const findings: Finding[] = [];
  for (const family of families) {
    const entities = doc.entities.filter((e) =>
      (family.kinds as readonly string[]).includes(e.kind),
    );
    if (entities.length)
      for (const e of entities) findings.push(family.run(doc, e));
    else
      findings.push(
        absent(
          family.section,
          family.title,
          "Perangkat untuk analisis ini belum ditempatkan.",
          "Belum dievaluasi.",
        ),
      );
  }
  return [...findings, acousticsFinding(doc)];
}
