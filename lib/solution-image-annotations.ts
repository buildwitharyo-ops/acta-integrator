type Point = readonly [x: number, y: number];
type Pin = { target: Point; caption: Point };
export type HeroAnnotation = { label: string; pin?: Pin };

// Percentages of each full, uncropped homepage image, measured from its top left.
// The target marks the object; the caption sits in nearby open space.
const imagePins: Record<string, Record<string, Pin>> = {
  "auditorium-performance-hall": {
    "Layar panggung": { target: [51, 40], caption: [55, 64] },
    "Speaker gantung": { target: [77.4, 31.5], caption: [77, 12] },
  },
  "smart-meeting-room": {
    "Layar presentasi": { target: [64, 30], caption: [32, 20] },
    "Kamera konferensi": { target: [62.9, 49.1], caption: [28.5, 47] },
    "Panel kontrol": { target: [58.5, 64.3], caption: [32, 81] },
  },
  "divisible-multipurpose-hall": {
    "Partisi geser": { target: [53, 54], caption: [45, 79] },
    "Layar per ruang": { target: [22.5, 44.6], caption: [23, 19] },
  },
  "pa-commercial-sound-system": {
    "Mikrofon paging": { target: [27.1, 71.5], caption: [28, 51] },
    "Speaker plafon": { target: [58.7, 7.6], caption: [73, 24] },
  },
  "smart-classroom-training-room": {
    "Layar pengajar": { target: [50, 47], caption: [37, 70] },
    "Speaker dinding": { target: [66.5, 37.5], caption: [75, 19] },
  },
  "house-of-worship": {
    "Speaker kolom": { target: [33.7, 35], caption: [37, 12] },
    "Kamera produksi": { target: [11.1, 24], caption: [24, 48] },
  },
  "broadcast-podcast-studio": {
    "Mikrofon studio": { target: [29.5, 45.2], caption: [25, 22] },
    "Headphone studio": { target: [58.4, 55.5], caption: [69, 78] },
  },
  "sports-entertainment-venue": {
    "Speaker lapangan": { target: [67.8, 24.2], caption: [45, 14] },
    "Layar informasi": { target: [85.1, 36.5], caption: [76, 59] },
  },
};

export function solutionImageAnnotations(
  asset: string | undefined,
  cmsLabels: string[],
  useImageDefaults: boolean,
): HeroAnnotation[] {
  const pins = asset ? imagePins[asset] : undefined;
  const labels = pins && useImageDefaults ? Object.keys(pins) : cmsLabels;
  return [...new Set(labels)].slice(0, 4).map(label => ({
    label,
    pin: pins && Object.hasOwn(pins, label) ? pins[label] : undefined,
  }));
}
