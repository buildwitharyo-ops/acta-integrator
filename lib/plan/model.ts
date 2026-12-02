import { cameraBasis, cameraPtz, cameraPtzLimits, withCameraPtz, type CameraPtz } from "./ptz";
export { cameraBasis, cameraPtz, cameraPtzLimits, withCameraPtz, type CameraPtz } from "./ptz";
import { z } from "zod";
import {
  DRIVE,
  TCC,
  WAF,
  driveOptics,
  driveZoomMode,
  productProfile,
  tccRange,
  wafPixelM,
} from "./products";
export {
  productProfile,
  productProfiles,
  type ProductProfile,
} from "./products";
import {
  CEILING_IDS,
  CEILING_LABEL,
  FLOOR_IDS,
  FLOOR_LABEL,
  WALL_IDS,
  WALL_LABEL,
} from "@/components/learn/alat/rt60-sabine/copy.id";
import {
  heightFromDiagonalIn,
  aspectRatio,
  type AspectId,
} from "@/components/learn/alat/ukuran-layar/calc";

export const KINDS = [
  "table",
  "chair",
  "display",
  "screen",
  "projector",
  "camera",
  "tableMic",
  "ceilingMic",
  "speaker",
] as const;
export type EntityKind = (typeof KINDS)[number];
export const LABELS: Record<EntityKind, string> = {
  table: "Meja",
  chair: "Kursi",
  display: "Display",
  screen: "Layar proyeksi",
  projector: "Proyektor",
  camera: "Kamera PTZ",
  tableMic: "Mikrofon meja",
  ceilingMic: "Mikrofon plafon",
  speaker: "Speaker plafon",
};
export type Point = { x: number; y: number; z: number };
export type Pose = Point & { yaw: number; pitch: number };
export const radians = (degrees: number) => (degrees * Math.PI) / 180;
export const degrees = (angle: number) => (angle * 180) / Math.PI;
export type Choice = { value: string | number; label: string };
export type Field = {
  key: string;
  label: string;
  defaultValue: string | number;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  options?: readonly Choice[];
};
const options = (values: readonly (string | number)[]): Choice[] =>
  values.map((value) => ({ value, label: String(value).replace("x", ":") }));
export const SURFACES = {
  floor: FLOOR_IDS.map((value) => ({ value, label: FLOOR_LABEL[value] })),
  wall: WALL_IDS.map((value) => ({ value, label: WALL_LABEL[value] })),
  ceiling: CEILING_IDS.map((value) => ({ value, label: CEILING_LABEL[value] })),
};
const numeric = (
  key: string,
  label: string,
  defaultValue: number,
  unit: string,
  min: number,
  max: number,
  step: number,
): Field => ({ key, label, defaultValue, unit, min, max, step });
const select = (
  key: string,
  label: string,
  defaultValue: string | number,
  choices: readonly Choice[],
): Field => ({ key, label, defaultValue, options: choices });
const aspectChoices = options(["16x9", "16x10", "4x3"]);
const radius = numeric("radius", "Radius ilustratif", 1.8, "m", 0.1, 12, 0.1);
export const PARAMETERS: Record<EntityKind, readonly Field[]> = {
  table: [
    select("shape", "Bentuk meja", "rect", [
      { value: "rect", label: "Persegi panjang" },
      { value: "oval", label: "Oval" },
    ]),
    numeric("width", "Lebar", 1.25, "m", 0.5, 8, 0.05),
    numeric("depth", "Panjang", 3.2, "m", 0.5, 15, 0.05),
    numeric("height", "Tinggi meja", 0.75, "m", 0.45, 1.25, 0.01),
  ],
  chair: [],
  display: [
    // The diagonal is a named user input in inches; dimensions() converts it once to metres.
    numeric("diagonalIn", "Diagonal panel", 75, "in", 20, 300, 1),
    select("aspect", "Rasio panel", "16x9", aspectChoices),
    select("contentAspect", "Rasio konten", "16x9", aspectChoices),
    select("model", "Model pandang", "bdm", [
      { value: "bdm", label: "BDM · elemen konten" },
      { value: "adm", label: "ADM · piksel" },
    ]),
    select("elementHeight", "Tinggi elemen (%)", 3, options([1, 2, 3, 4])),
    select(
      "resolution",
      "Resolusi vertikal (px)",
      1080,
      options([720, 1080, 1440, 2160]),
    ),
  ],
  screen: [
    numeric("width", "Lebar gambar", 2.4, "m", 0.3, 20, 0.05),
    select(
      "aspect",
      "Rasio gambar",
      "16x9",
      options(["16x9", "16x10", "4x3", "21x9"]),
    ),
  ],
  projector: [
    select("targetScreenId", "Layar tujuan", "", []),
    numeric("throwRatio", "Throw ratio desain", 1.5, "", 0.15, 10, 0.05),
    numeric("minRatio", "Batas lensa bawah", 1.2, "", 0.1, 10, 0.05),
    numeric("maxRatio", "Batas lensa atas", 2, "", 0.1, 10, 0.05),
    numeric("lumens", "Output nominal", 3500, "lm", 50, 100000, 50),
    numeric("gain", "Gain layar", 1, "", 0.1, 4, 0.05),
    select("ambient", "Target cahaya sekitar", "terkontrol", [
      { value: "gelap", label: "Gelap · 12 fL" },
      { value: "terkontrol", label: "Terkontrol · 22 fL" },
      { value: "tinggi", label: "Terang · 40 fL" },
    ]),
    numeric("output", "Output yang dipertahankan", 75, "%", 1, 100, 1),
  ],
  camera: [
    numeric("hFov", "FoV horizontal pada 1×", radians(90), "°", 10, 160, 1),
    select("aspect", "Rasio sensor", 16 / 9, [
      { value: 16 / 9, label: "16:9" },
      { value: 4 / 3, label: "4:3" },
      { value: 1, label: "1:1" },
    ]),
  ],
  tableMic: [radius],
  ceilingMic: [{ ...radius, defaultValue: 2.2 }],
  speaker: [
    numeric("dispersion", "Sudut dispersi", radians(100), "°", 10, 150, 1),
  ],
};
const zoom = select("zoomMode", "Zoom optik", "wide", [
  { value: "wide", label: "Wide · 1×" },
  { value: "tele", label: "Tele · 20×" },
]);
const driveFields = [
  zoom,
  ...PARAMETERS.camera.map((f) =>
    f.key === "hFov"
      ? { ...f, label: "FoV horizontal", min: 3.2 }
      : { ...f, label: "Rasio keluaran video" },
  ),
];
const tccFields = [
  numeric("talkerHeight", "Tinggi mulut pembicara", 1.2, "m", 0.5, 2.2, 0.05),
  numeric(
    "maxTalkerDistance",
    "Batas jarak ke pembicara",
    tccRange.max,
    "m",
    5,
    5,
    1,
  ),
];
export function parametersFor(e: Entity): readonly Field[] {
  if (e.profileId === DRIVE) {
    if (e.params.zoomMode !== "intermediate") return driveFields;
    return [{ ...zoom, options: [...zoom.options!, { value: "intermediate", label: `${cameraPtz(e).zoom}× · estimasi` }] }, ...driveFields.slice(1)];
  }
  if (e.profileId === TCC) return tccFields;
  return PARAMETERS[e.kind];
}
const productMethod = "manufacturer-geometry-1";
const METHODS = {
  display: "acta-view-1",
  camera: "pinhole-1",
  projection: "axial-throw-1",
  acoustics: "octave-diffuse-1",
  microphone: "illustrative-disc-1",
  speaker: "downward-cone-1",
} as const;
const scalar = z.union([z.number().finite(), z.string().max(80)]);
const id = z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/);
const entitySchema = z.strictObject({
  id,
  kind: z.enum(KINDS),
  profileId: id,
  profileVersion: z.literal(1),
  x: z.number().min(-40).max(40),
  y: z.number().min(-10).max(15),
  z: z.number().min(-40).max(40),
  yaw: z
    .number()
    .min(-2 * Math.PI)
    .max(2 * Math.PI),
  pitch: z
    .number()
    .min(-Math.PI / 2)
    .max(Math.PI / 2),
  inverted: z.literal(true).optional(),
  // Optional v1 joint position relative to the existing installation transform.
  ptz: z.strictObject({
    version: z.literal(1), pan: z.number().finite(), tilt: z.number().finite(), zoom: z.number().finite(),
  }).optional(),
  params: z.record(z.string().max(32), scalar),
});
export type Entity = z.infer<typeof entitySchema>;
export const ROOM_NAME_MAX_LENGTH = 80;
const roomName = z.string().trim().max(ROOM_NAME_MAX_LENGTH).optional();
const roomSchema = z.strictObject({
  name: roomName,
  location: roomName,
  width: z.number().min(2).max(20),
  depth: z.number().min(2).max(20),
  height: z.number().min(2).max(6),
  eyeHeight: z.number().min(0.8).max(1.8),
  surfaces: z.strictObject({
    floor: z.enum(FLOOR_IDS),
    wall: z.enum(WALL_IDS),
    ceiling: z.enum(CEILING_IDS),
    windowArea: z.number().min(0).max(480),
    targetSeconds: z.number().min(0.1).max(4),
    occupied: z.boolean(),
    occupants: z.number().int().min(0).max(32).optional(),
  }),
});
export type Room = z.infer<typeof roomSchema>;
export type RoomDocument = {
  schemaVersion: 1;
  catalogVersion: 1;
  methods: typeof METHODS & { products?: typeof productMethod };
  room: Room;
  entities: Entity[];
};
const methodsSchema = z.strictObject({
  display: z.literal(METHODS.display),
  camera: z.literal(METHODS.camera),
  projection: z.literal(METHODS.projection),
  acoustics: z.literal(METHODS.acoustics),
  microphone: z.literal(METHODS.microphone),
  speaker: z.literal(METHODS.speaker),
  products: z.literal(productMethod).optional(),
});
const documentSchema = z.strictObject({
  schemaVersion: z.literal(1),
  catalogVersion: z.literal(1),
  methods: methodsSchema,
  room: roomSchema,
  entities: z.array(entitySchema).max(100),
});
export const MAX_FILE_BYTES = 256 * 1024;
export function validateRoom(value: unknown): RoomDocument {
  const result = documentSchema.safeParse(value);
  if (!result.success)
    throw new Error(
      "Format, versi, atau nilai ruang tidak didukung. Gunakan file ACTA Plan v1.",
    );
  const doc = result.data;
  const ids = new Set<string>();
  for (const entity of doc.entities) {
    if (entity.inverted && entity.kind !== "camera")
      throw new Error("Pemasangan terbalik hanya tersedia untuk kamera.");
    if (entity.ptz) {
      const { pan, tilt, zoom } = entity.ptz;
      const bounds = cameraPtzLimits(entity);
      if (entity.kind !== "camera" || pan < bounds.panMin || pan > bounds.panMax ||
          tilt < bounds.tiltMin || tilt > bounds.tiltMax || zoom < bounds.zoomMin || zoom > bounds.zoomMax)
        throw new Error("Posisi PTZ di luar rentang profil kamera.");
      if (entity.profileId === DRIVE && entity.params.zoomMode !== driveZoomMode(zoom))
        throw new Error("Posisi zoom tidak cocok dengan mode lensa kamera.");
    } else if (entity.profileId === DRIVE && entity.params.zoomMode === "intermediate") {
      throw new Error("Posisi zoom PTZ diperlukan untuk lensa menengah.");
    }
    const profile = productProfile(entity);
    if (
      ids.has(entity.id) ||
      (!profile && entity.profileId !== "generic-" + entity.kind)
    )
      throw new Error("ID objek ganda atau profil tidak dikenal.");
    ids.add(entity.id);
    if (profile) {
      if (doc.methods.products !== productMethod)
        throw new Error("Metode simulasi profil produk tidak didukung.");
      for (const [key, value] of Object.entries(profile.fixed)) {
        // Different browser math libraries may round derived intermediate angles by a few ULPs.
        if (entity.params.zoomMode === "intermediate" && key === "hFov" &&
            typeof value === "number" && typeof entity.params[key] === "number" &&
            Math.abs(entity.params[key] - value) < 1e-12) entity.params[key] = value;
        if (entity.params[key] !== value)
          throw new Error("Parameter tetap produk berubah: " + key);
      }
    }
    const fields = parametersFor(entity);
    if (Object.keys(entity.params).length !== fields.length)
      throw new Error("Parameter objek tidak lengkap atau tidak dikenal.");
    for (const field of fields) {
      const val = entity.params[field.key];
      if (field.key === "targetScreenId") {
        if (
          typeof val !== "string" ||
          (val !== "" && !id.safeParse(val).success)
        )
          throw new Error("ID layar tujuan tidak valid.");
      } else if (field.options) {
        if (!field.options.some((option) => option.value === val))
          throw new Error("Pilihan parameter tidak valid: " + field.label);
      } else {
        if (typeof val !== "number" || !Number.isFinite(val))
          throw new Error("Angka diperlukan: " + field.label);
        const n = field.unit === "°" ? degrees(val) : val;
        if (
          n < (field.min ?? -Infinity) - 1e-8 ||
          n > (field.max ?? Infinity) + 1e-8
        )
          throw new Error("Nilai di luar batas: " + field.label);
      }
    }
    if (
      entity.kind === "projector" &&
      Number(entity.params.minRatio) > Number(entity.params.maxRatio)
    )
      throw new Error("Rentang lensa terbalik.");
  }
  for (const entity of doc.entities) {
    if (
      entity.kind === "projector" &&
      entity.params.targetScreenId &&
      !doc.entities.some(
        (screen) =>
          screen.kind === "screen" &&
          screen.id === entity.params.targetScreenId,
      )
    )
      throw new Error("Layar tujuan proyektor tidak ditemukan.");
    const half = halfExtents(entity);
    if (
      (floorMounted(entity) && Math.abs(entity.y - half.y) > 0.001) ||
      (ceilingMounted(entity) &&
        Math.abs(entity.y - (doc.room.height - half.y)) > 0.001) ||
      (wallMounted(entity) && Math.abs(entity.z - half.z) > 0.001) ||
      ((entity.kind === "display" || entity.kind === "screen") &&
        entity.yaw !== 0) ||
      (entity.kind !== "camera" &&
        entity.kind !== "projector" &&
        Math.abs(
          entity.pitch - (entity.kind === "speaker" ? -Math.PI / 2 : 0),
        ) > 0.001)
    )
      throw new Error("Transformasi perangkat tidak sesuai dudukannya.");
  }
  const seats = doc.entities.filter((e) => e.kind === "chair").length;
  if (seats < 1 || seats > 32) throw new Error("Jumlah kursi harus 1–32.");
  if ((doc.room.surfaces.occupants ?? 0) > seats)
    throw new Error("Jumlah penghuni akustik melebihi kursi.");
  return doc;
}
export function parseRoom(text: string): RoomDocument {
  if (new TextEncoder().encode(text).length > MAX_FILE_BYTES)
    throw new Error("Batas file ruang 256 KB.");
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error("JSON tidak dapat dibaca.");
  }
  // Common data has five levels. Inspect iteratively before validating any deep object.
  const pending: { value: unknown; level: number }[] = [{ value, level: 1 }];
  while (pending.length) {
    const item = pending.pop()!;
    if (item.value === null || typeof item.value !== "object") continue;
    if (item.level > 8) throw new Error("Struktur file ruang terlalu dalam.");
    for (const child of Object.values(item.value))
      pending.push({ value: child, level: item.level + 1 });
  }
  return validateRoom(value);
}
const sizes: Record<EntityKind, readonly [number, number, number]> = {
  table: [1.25, 0.75, 3.2],
  chair: [0.49, 0.88, 0.52],
  display: [1.66, 0.93, 0.07],
  screen: [2.4, 1.35, 0.04],
  projector: [0.38, 0.16, 0.32],
  camera: [0.2, 0.16, 0.16],
  tableMic: [0.14, 0.045, 0.14],
  ceilingMic: [0.3, 0.07, 0.3],
  speaker: [0.25, 0.1, 0.25],
};
export function dimensions(entity: Entity) {
  const profile = productProfile(entity);
  if (profile) return { ...profile.body };
  let [width, height, depth] = sizes[entity.kind];
  const p = entity.params;
  if (entity.kind === "table") {
    width = Number(p.width);
    height = Number(p.height);
    depth = Number(p.depth);
  }
  if (entity.kind === "display") {
    height = heightFromDiagonalIn(Number(p.diagonalIn), p.aspect as AspectId);
    width = height * aspectRatio(p.aspect as AspectId);
  }
  if (entity.kind === "screen") {
    width = Number(p.width);
    const [w, h] = String(p.aspect).split("x").map(Number);
    height = (width * (h ?? 9)) / (w ?? 16);
  }
  return { width, height, depth };
}
/** Emitting area before content fitting, independent of the case and bezel. */
export function displayImageSize(e: Entity) {
  if (e.profileId === WAF)
    return { width: 3840 * wafPixelM, height: 2160 * wafPixelM };
  const { width, height } = dimensions(e);
  return { width, height };
}
export function forward(e: Pick<Entity, "yaw" | "pitch">): Point {
  return {
    x: Math.sin(e.yaw) * Math.cos(e.pitch),
    y: Math.sin(e.pitch),
    z: Math.cos(e.yaw) * Math.cos(e.pitch),
  };
}
export function opticalOrigin(e: Entity): Point {
  if (e.profileId === TCC)
    return { x: e.x, y: e.y - dimensions(e).height / 2, z: e.z };
  const axis = e.kind === "camera" ? cameraBasis(e).axis : forward(e),
    offset =
      (e.kind === "speaker" ? dimensions(e).height : dimensions(e).depth) / 2;
  return {
    x: e.x + axis.x * offset,
    y: e.y + axis.y * offset,
    z: e.z + axis.z * offset,
  };
}
export function horizontalFov(e: Entity) {
  if (e.profileId === DRIVE) return driveOptics(cameraPtz(e).zoom).horizontal;
  const base = Number(e.params.hFov), zoom = cameraPtz(e).zoom;
  return zoom === 1 ? base : 2 * Math.atan(Math.tan(base / 2) / zoom);
}
export function verticalFov(e: Entity) {
  if (e.profileId === DRIVE) return driveOptics(cameraPtz(e).zoom).vertical;
  return 2 * Math.atan(Math.tan(horizontalFov(e) / 2) / Number(e.params.aspect));
}
/** THREE projection uses both independently specified lens angles. Video retains its own raster aspect. */
export function cameraFrustumAspect(e: Entity) {
  return e.profileId === DRIVE
    ? Math.tan(horizontalFov(e) / 2) / Math.tan(verticalFov(e) / 2)
    : Number(e.params.aspect);
}
const blankEntity = (kind: EntityKind, id: string): Entity => ({
  id,
  kind,
  profileId: "generic-" + kind,
  profileVersion: 1,
  x: 0,
  y: 0,
  z: 0,
  yaw: 0,
  pitch: 0,
  params: Object.fromEntries(
    PARAMETERS[kind].map((field) => [field.key, field.defaultValue]),
  ),
});
const nextId = (kind: EntityKind, doc: RoomDocument) => {
  let n = 1;
  while (doc.entities.some((e) => e.id === kind + "-" + n)) n++;
  return kind + "-" + n;
};
function seatAt(index: number, table: Entity, id: string): Entity {
  const chair = blankEntity("chair", id);
  const side = index % 2 === 0 ? -1 : 1;
  const x = side * (Number(table.params.width) / 2 + 0.4);
  const row = Math.floor(index / 2);
  // Alternate adding pairs about the table centre. Existing seats keep their transforms.
  const offset = row % 2 === 0 ? -(row / 2 + 0.5) : (row + 1) / 2 - 0.5;
  const z = offset * 0.82;
  return {
    ...chair,
    x: table.x + x * Math.cos(table.yaw) + z * Math.sin(table.yaw),
    z: table.z - x * Math.sin(table.yaw) + z * Math.cos(table.yaw),
    y: dimensions(chair).height / 2,
    yaw: table.yaw - (side * Math.PI) / 2,
  };
}
export function createPreset(count: 4 | 8 | 12 = 8): RoomDocument {
  const [width, depth, height] =
    count === 4
      ? ([4.2, 5, 2.8] as const)
      : count === 8
        ? ([6, 8, 3] as const)
        : ([7.2, 10, 3.3] as const);
  const doc: RoomDocument = {
    schemaVersion: 1,
    catalogVersion: 1,
    methods: { ...METHODS },
    room: {
      width,
      depth,
      height,
      eyeHeight: 1.15,
      surfaces: {
        floor: "karpet-tipis",
        wall: "gypsum",
        ceiling: "akustik",
        windowArea: 4,
        targetSeconds: 0.6,
        occupied: true,
      },
    },
    entities: [],
  };
  const table = blankEntity("table", "table-1");
  table.params.depth = (count / 2) * 0.82 + 0.1;
  table.y = 0.375;
  table.z = depth * 0.56;
  const panel = blankEntity("display", "display-1");
  panel.params.diagonalIn = count === 4 ? 55 : count === 8 ? 75 : 98;
  panel.y = 1.55;
  panel.z = dimensions(panel).depth / 2;
  doc.entities.push(
    table,
    ...Array.from({ length: count }, (_, i) =>
      seatAt(i, table, "chair-" + (i + 1)),
    ),
    panel,
  );
  for (const kind of ["camera", "tableMic", "speaker"] as const) {
    const device = makeEntity(kind, doc);
    if (kind === "camera") {
      device.y = Math.max(2.35, panel.y + dimensions(panel).height / 2 + 0.2);
      device.pitch = radians(-8);
    }
    doc.entities.push(constrained(doc, device));
  }
  if (count === 12) {
    panel.x = -width / 4;
    const ceilingMic = makeEntity("ceilingMic", doc);
    ceilingMic.z = depth * 0.69;
    doc.entities.push(ceilingMic);
    return addProjectionPair(doc);
  }
  return doc;
}
const limit = (n: number, min: number, max: number) =>
  min > max ? (min + max) / 2 : Math.max(min, Math.min(max, n));
const floorMounted = (e: Entity) => e.kind === "chair" || e.kind === "table";
const wallMounted = (e: Entity) =>
  e.kind === "display" || e.kind === "screen";
const ceilingMounted = (e: Entity) =>
  e.kind === "ceilingMic" || e.kind === "speaker";
// The tilted body projects a different depth onto the floor before yaw is applied.
export function pitchedEnvelope(e: Entity) {
  const size = dimensions(e);
  if (e.kind !== "camera" && e.kind !== "projector") return size;
  const c = Math.abs(Math.cos(e.pitch));
  const s = Math.abs(Math.sin(e.pitch));
  return {
    width: size.width,
    height: c * size.height + s * size.depth,
    depth: c * size.depth + s * size.height,
  };
}
function halfExtents(e: Entity) {
  const size = pitchedEnvelope(e);
  const c = Math.abs(Math.cos(e.yaw));
  const s = Math.abs(Math.sin(e.yaw));
  return {
    x: (c * size.width + s * size.depth) / 2,
    y: size.height / 2,
    z: (s * size.width + c * size.depth) / 2,
  };
}
function supportTable(doc: RoomDocument, point: Point): Entity | undefined {
  return doc.entities.find((table) => {
    if (table.kind !== "table") return false;
    const dx = point.x - table.x,
      dz = point.z - table.z,
      size = dimensions(table);
    const u =
      (dx * Math.cos(table.yaw) - dz * Math.sin(table.yaw)) / (size.width / 2);
    const v =
      (dx * Math.sin(table.yaw) + dz * Math.cos(table.yaw)) / (size.depth / 2);
    return table.params.shape === "oval"
      ? u * u + v * v <= 1
      : Math.abs(u) <= 1 && Math.abs(v) <= 1;
  });
}
function constrained(doc: RoomDocument, e: Entity): Entity {
  const room = doc.room;
  const yaw =
    ((((e.yaw + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) -
    Math.PI;
  e = { ...e, yaw, pitch: limit(e.pitch, -Math.PI / 2, Math.PI / 2) };
  if (e.kind === "screen" || e.kind === "display") e.yaw = 0;
  if (e.kind !== "camera" && e.kind !== "projector")
    e.pitch = e.kind === "speaker" ? -Math.PI / 2 : 0;
  const half = halfExtents(e);
  e.x = limit(e.x, -room.width / 2 + half.x, room.width / 2 - half.x);
  e.z = wallMounted(e) ? half.z : limit(e.z, half.z, room.depth - half.z);
  e.y = limit(e.y, half.y, room.height - half.y);
  if (floorMounted(e)) e.y = half.y;
  if (ceilingMounted(e)) e.y = room.height - half.y;
  if (e.kind === "tableMic") {
    const table = supportTable(doc, e);
    if (table) e.y = table.y + dimensions(table).height / 2 + half.y;
  }
  return e;
}
export function moveEntity(
  doc: RoomDocument,
  id: string,
  pose: Partial<Pose>,
): RoomDocument {
  if (Object.values(pose).some((n) => !Number.isFinite(n)))
    throw new Error("Transformasi harus berupa angka hingga.");
  return {
    ...doc,
    entities: doc.entities.map((e) =>
      e.id === id ? constrained(doc, { ...e, ...pose }) : e,
    ),
  };
}
export function setCameraInverted(
  doc: RoomDocument,
  id: string,
  inverted: boolean,
): RoomDocument {
  const entity = doc.entities.find((item) => item.id === id);
  if (!entity || entity.kind !== "camera")
    throw new Error("Pilih kamera untuk mengubah pemasangannya.");
  if (Boolean(entity.inverted) === inverted) return doc;
  const updated = { ...entity };
  if (inverted) updated.inverted = true;
  else delete updated.inverted;
  // Preserve operator framing whenever the inverted motor travel permits it.
  const camera = withCameraPtz(updated, {});
  return { ...doc, entities: doc.entities.map((item) => item.id === id ? camera : item) };
}

export function resizeRoom(
  doc: RoomDocument,
  change: Partial<Pick<Room, "width" | "depth" | "height">>,
): RoomDocument {
  const room = roomSchema.parse({ ...doc.room, ...change });
  return {
    ...doc,
    room,
    entities: doc.entities.map((e) => {
      if (ceilingMounted(e) || e.kind === "projector")
        return { ...e, y: e.y + room.height - doc.room.height };
      return e;
    }),
  };
}
export function setParticipants(
  doc: RoomDocument,
  count: number,
): RoomDocument {
  if (!Number.isInteger(count) || count < 1 || count > 32)
    throw new Error("Jumlah peserta harus 1–32.");
  const chairs = doc.entities.filter((e) => e.kind === "chair");
  if (doc.entities.length - chairs.length + count > 100)
    throw new Error("Batas 100 objek per ruang.");
  let entities = doc.entities.filter(
    (e) => e.kind !== "chair" || chairs.indexOf(e) < count,
  );
  const table = doc.entities.find((e) => e.kind === "table") ?? {
    ...blankEntity("table", "layout"),
    z: doc.room.depth / 2,
  };
  let slot = 0;
  for (let i = chairs.length; i < count; i++) {
    const seatId = nextId("chair", { ...doc, entities });
    let seat = seatAt(slot++, table, seatId);
    // Fill gaps left by a previously removed chair while preserving moved seats.
    while (
      entities.some(
        (e) =>
          e.kind === "chair" && Math.hypot(e.x - seat.x, e.z - seat.z) < 0.45,
      )
    ) {
      seat = seatAt(slot++, table, seatId);
    }
    entities = [...entities, seat];
  }
  return { ...doc, room: roomWithSeatCount(doc.room, count), entities };
}
function roomWithSeatCount(room: Room, count: number): Room {
  if ((room.surfaces.occupants ?? 0) <= count) return room;
  return { ...room, surfaces: { ...room.surfaces, occupants: count } };
}
export function makeEntity(kind: EntityKind, doc: RoomDocument): Entity {
  const e = blankEntity(kind, nextId(kind, doc)),
    size = dimensions(e);
  Object.assign(e, { x: 0, z: doc.room.depth / 2, y: doc.room.height / 2 });
  if (kind === "display" || kind === "screen") e.y = 1.55;
  if (kind === "camera") {
    e.y = 2.28;
    e.z = size.depth / 2;
  }
  if (kind === "projector") {
    e.y = 1.55;
    e.yaw = Math.PI;
    e.params.targetScreenId =
      doc.entities.find((el) => el.kind === "screen")?.id ?? "";
  }
  if (kind === "tableMic") {
    const table = doc.entities.find((el) => el.kind === "table");
    if (table) {
      e.x = table.x;
      e.z = table.z;
      e.y = table.y + dimensions(table).height / 2 + size.height / 2;
    }
  }
  if (kind === "speaker") {
    e.pitch = -Math.PI / 2;
    e.x = doc.room.width / 4;
  }
  return constrained(doc, e);
}
/** Replace a single device model; retain identity, placement and any compatible project choices. */
export function setEntityProfile(
  doc: RoomDocument,
  id: string,
  profileId: string,
): RoomDocument {
  const previous = doc.entities.find((e) => e.id === id);
  if (!previous) throw new Error("Objek tidak ditemukan.");
  if (previous.profileId === profileId) return doc;
  const entity = { ...previous, profileId, params: {} as Entity["params"] };
  delete entity.ptz;
  const profile = productProfile(entity),
    oldProfile = productProfile(previous);
  if (!profile && profileId !== "generic-" + previous.kind)
    throw new Error("Profil tidak tersedia untuk jenis objek ini.");
  for (const field of parametersFor(entity)) {
    const wasFixed = oldProfile && Object.hasOwn(oldProfile.fixed, field.key);
    entity.params[field.key] =
      profile?.fixed[field.key] ??
      (!wasFixed ? previous.params[field.key] : undefined) ??
      field.defaultValue;
  }
  const methods = profile
    ? ({ ...doc.methods, products: productMethod } as const)
    : doc.methods;
  return validateRoom({
    ...doc,
    methods,
    entities: doc.entities.map((e) =>
      e.id === id ? constrained(doc, entity) : e,
    ),
  });
}
export function addEntity(
  doc: RoomDocument,
  kind: EntityKind,
  profileId = "generic-" + kind,
): RoomDocument {
  if (
    profileId !== "generic-" + kind &&
    !productProfile({ kind, profileId, params: {} })
  )
    throw new Error("Profil tidak tersedia untuk jenis objek ini.");
  if (kind === "chair")
    return setParticipants(
      doc,
      doc.entities.filter((e) => e.kind === "chair").length + 1,
    );
  if (doc.entities.length >= 100) throw new Error("Batas 100 objek per ruang.");
  const e = makeEntity(kind, doc);
  return setEntityProfile(
    { ...doc, entities: [...doc.entities, e] },
    e.id,
    profileId,
  );
}
export function removeEntity(doc: RoomDocument, id: string): RoomDocument {
  if (
    doc.entities.find((e) => e.id === id)?.kind === "chair" &&
    doc.entities.filter((e) => e.kind === "chair").length === 1
  )
    throw new Error("Pertahankan sedikitnya satu kursi.");
  return {
    ...doc,
    room: roomWithSeatCount(
      doc.room,
      doc.entities.filter((e) => e.kind === "chair" && e.id !== id).length,
    ),
    entities: doc.entities
      .filter((e) => e.id !== id)
      .map((e) =>
        e.params.targetScreenId === id
          ? { ...e, params: { ...e.params, targetScreenId: "" } }
          : e,
      ),
  };
}
/** A single joint edit or completed gesture is one room history command. */
export function setCameraPtz(doc: RoomDocument, id: string, update: Partial<CameraPtz>): RoomDocument {
  const e = doc.entities.find((item) => item.id === id);
  if (!e) throw new Error("Kamera tidak ditemukan.");
  const next = withCameraPtz(e, update);
  return next === e ? doc : { ...doc, entities: doc.entities.map((item) => item.id === id ? next : item) };
}
export function updateParameter(
  doc: RoomDocument,
  id: string,
  key: string,
  value: string | number,
): RoomDocument {
  const entities = doc.entities.map((e) => {
    if (e.id !== id) return e;
    const profile = productProfile(e);
    if (profile && Object.hasOwn(profile.fixed, key))
      throw new Error("Parameter ini ditetapkan oleh spesifikasi produk.");
    const next = { ...e, params: { ...e.params, [key]: value } };
    if (e.profileId === DRIVE && key === "zoomMode") {
      if (value === "intermediate" && e.params.zoomMode === "intermediate") return e;
      if (value !== "wide" && value !== "tele") throw new Error("Mode zoom tidak dikenal.");
      return withCameraPtz(e, { zoom: value === "tele" ? 20 : 1 });
    }
    // Keep floor/ceiling/front anchors while allowing an oversized object to show a conflict.
    if (e.kind === "table" && key === "height")
      next.y = dimensions(next).height / 2;
    return next;
  });
  return validateRoom({ ...doc, entities });
}
function overlaps(a: Entity, b: Entity) {
  const sa = pitchedEnvelope(a),
    sb = pitchedEnvelope(b);
  if (Math.abs(a.y - b.y) >= (sa.height + sb.height) / 2 - 0.005) return false;
  const dx = b.x - a.x,
    dz = b.z - a.z;
  for (const yaw of [a.yaw, b.yaw]) {
    for (const t of [yaw, yaw + Math.PI / 2]) {
      const r = (size: typeof sa, angle: number) =>
        (Math.abs(Math.cos(t - angle)) * size.width +
          Math.abs(Math.sin(t - angle)) * size.depth) /
        2;
      if (
        Math.abs(dx * Math.cos(t) - dz * Math.sin(t)) >=
        r(sa, a.yaw) + r(sb, b.yaw) - 0.005
      )
        return false;
    }
  }
  return true;
}
export function conflicts(doc: RoomDocument): string[] {
  const out: string[] = [];
  for (const [i, e] of doc.entities.entries()) {
    const h = halfExtents(e),
      r = doc.room;
    if (
      Math.abs(e.x) + h.x > r.width / 2 + 0.001 ||
      e.z - h.z < -0.001 ||
      e.z + h.z > r.depth + 0.001 ||
      e.y - h.y < -0.001 ||
      e.y + h.y > r.height + 0.001
    )
      out.push(LABELS[e.kind] + " " + e.id + " melewati batas ruang.");
    if (e.kind === "tableMic") {
      const table = supportTable(doc, e);
      if (
        !table ||
        Math.abs(e.y - h.y - (table.y + dimensions(table).height / 2)) > 0.015
      )
        out.push(
          "Mikrofon " + e.id + " memerlukan permukaan meja pada posisi ini.",
        );
    }
    for (const b of doc.entities.slice(i + 1))
      if (overlaps(e, b))
        out.push(
          LABELS[e.kind] +
            " " +
            e.id +
            " bertumpuk dengan " +
            LABELS[b.kind] +
            " " +
            b.id +
            ".",
        );
  }
  if (
    doc.room.surfaces.windowArea >
    2 * (doc.room.width + doc.room.depth) * doc.room.height
  )
    out.push("Luas kaca melebihi seluruh dinding.");
  return out;
}

/** Add an aligned generic lens and screen without replacing existing equipment. */
export function addProjectionPair(doc: RoomDocument): RoomDocument {
  if (doc.entities.length > 98)
    throw new Error("Pasangan proyeksi memerlukan dua slot objek.");
  const screen = makeEntity("screen", doc);
  screen.params.width = Math.min(
    2.4,
    doc.room.width * 0.42,
    doc.room.depth * 0.46,
  );
  // Prefer a clear part of the front wall, including in rooms with a central flat panel.
  const edge = doc.room.width / 2 - 0.04;
  const used = doc.entities
    .filter((e) => wallMounted(e) || (e.kind === "camera" && e.z - halfExtents(e).z < 0.06))
    .map((e) => ({
      left: Math.max(-edge, e.x - halfExtents(e).x - 0.06),
      right: Math.min(edge, e.x + halfExtents(e).x + 0.06),
    }))
    .sort((a, b) => a.left - b.left);
  let cursor = -edge;
  const gaps: { left: number; right: number }[] = [];
  for (const span of used) {
    if (span.left > cursor) gaps.push({ left: cursor, right: span.left });
    cursor = Math.max(cursor, span.right);
  }
  if (cursor < edge) gaps.push({ left: cursor, right: edge });
  const gap = gaps.sort(
    (a, b) => b.right - b.left - (a.right - a.left) || b.right - a.right,
  )[0];
  if (gap && gap.right - gap.left >= 0.3) {
    screen.params.width = Math.min(
      Number(screen.params.width),
      gap.right - gap.left,
    );
    screen.x = (gap.left + gap.right) / 2;
  }
  screen.y = Math.min(
    1.7,
    doc.room.height - dimensions(screen).height / 2 - 0.1,
  );
  const withScreen = { ...doc, entities: [...doc.entities, screen] };
  const projector = makeEntity("projector", withScreen);
  projector.params.targetScreenId = screen.id;
  const center = opticalOrigin(screen);
  projector.x = center.x;
  projector.y = center.y;
  projector.yaw = Math.PI;
  projector.pitch = 0;
  projector.z =
    center.z +
    Number(projector.params.throwRatio) * dimensions(screen).width +
    dimensions(projector).depth / 2;
  return {
    ...withScreen,
    entities: [...withScreen.entities, constrained(withScreen, projector)],
  };
}
