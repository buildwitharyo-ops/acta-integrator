export type Source = "a" | "b" | "c";
export type Signal = Source | "participants" | "camera";

export const sources: Record<Signal, { label: string; color: string }> = {
  a: { label: "Laptop A", color: "#f3b879" },
  b: { label: "Laptop B", color: "#83cde6" },
  c: { label: "Laptop C", color: "#9bcaa6" },
  participants: { label: "Video peserta", color: "#aebee3" },
  camera: { label: "Kamera ruang", color: "#aebee3" },
};

export const hybridSources = { a: "Anggaran", b: "Rencana kerja" };
export type HybridSource = keyof typeof hybridSources;
export type HybridState = { local: HybridSource; input: HybridSource; sharing: boolean };
export type RoomSources = readonly [Source, Source, Source];
export type Partition = "separate" | "pair" | "all";
export type HybridScene = { kind: "hybrid"; state: HybridState; dual: boolean };
export type MatrixScene = { kind: "matrix"; outputs: RoomSources; partition: Partition };
export type Scene = HybridScene | MatrixScene;

export const hybridStart: HybridState = { local: "a", input: "a", sharing: false };
export const hybridCases = {
  restore: { start: hybridStart, target: { ...hybridStart, sharing: true } },
  guest: { start: { local: "b", input: "a", sharing: true }, target: { local: "b", input: "b", sharing: true } },
} as const;

export const roomPresets: Record<Partition, RoomSources> = {
  separate: ["a", "b", "c"],
  pair: ["a", "a", "c"],
  all: ["b", "b", "b"],
};

export const matrixCases = {
  training: { start: roomPresets.separate, target: roomPresets.pair, partition: "pair" },
  reset: { start: roomPresets.pair, target: ["b", "a", "c"], partition: "separate" },
} as const;

export function remoteSignal(state: HybridState): Signal {
  return state.sharing ? state.input : "camera";
}

export function hybridResult(state: HybridState, target: HybridState) {
  if (state.local !== target.local) return "Layar utama menampilkan dokumen yang berbeda dari agenda rapat.";
  if (state.input !== target.input) return "Input konferensi masih membawa dokumen yang berbeda. Telusuri sumber pada input itu.";
  if (state.sharing !== target.sharing) return "Input konferensi sudah sesuai. Peserta online masih melihat kamera. Periksa status berbagi.";
  return null;
}

export function matrixResult(outputs: RoomSources, target: RoomSources) {
  const room = outputs.findIndex((source, index) => source !== target[index]);
  return room < 0 ? null : `Layar ruang ${room + 1} masih menerima ${sources[outputs[room]!].label}. Cocokkan kembali dengan agenda ruang itu.`;
}
