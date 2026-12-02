import {
  AIR_4M_4KHZ,
  AIR_ABSORPTION_VOLUME_THRESHOLD,
  CEILING_ALPHA,
  FLOOR_ALPHA,
  GLASS_ALPHA,
  OCTAVE_BANDS,
  PANEL_50MM_ALPHA,
  PERSON_ABSORPTION,
  SABINE_CONSTANT,
  WALL_ALPHA,
  sabineRt60,
  selectModel,
  schroederFrequency,
  roomConstantOf,
  criticalDistanceOf,
} from "@/components/learn/alat/rt60-sabine/calc";
import { type RoomDocument } from "./model";

export function decayTimes(
  volume: number,
  surface: number,
  boundaryAbsorption: number,
  additional = 0,
) {
  if (
    ![volume, surface, boundaryAbsorption, additional].every(Number.isFinite) ||
    volume <= 0 ||
    surface <= 0 ||
    boundaryAbsorption < 0 ||
    additional < 0 ||
    boundaryAbsorption > surface
  )
    return {
      sabine: null,
      eyring: null,
      selected: null,
      model: "sabine" as const,
    };
  const alpha = boundaryAbsorption / surface,
    model = selectModel(alpha);
  const total = boundaryAbsorption + additional;
  const sabine = total > 0 ? sabineRt60(volume, total) : null;
  // Occupants and air are separate absorption terms, never wall coefficients inside the logarithm.
  const denominator =
    alpha < 1 ? -surface * Math.log1p(-alpha) + additional : NaN;
  const eyring =
    denominator > 0 && Number.isFinite(denominator)
      ? (SABINE_CONSTANT * volume) / denominator
      : null;
  return {
    sabine,
    eyring,
    selected: model === "sabine" ? sabine : eyring,
    model,
  };
}
export function roomAcoustics(doc: RoomDocument) {
  const { width, depth, height, surfaces } = doc.room,
    floor = width * depth,
    walls = 2 * (width + depth) * height;
  const area = 2 * floor + walls,
    volume = floor * height,
    glass = surfaces.windowArea,
    wall = walls - glass;
  if (wall < 0) return null;
  const people = surfaces.occupied
    ? (surfaces.occupants ??
      doc.entities.filter((e) => e.kind === "chair").length)
    : 0;
  const available = wall + floor;
  const bands = OCTAVE_BANDS.map((hz, index) => {
    const floorAlpha = FLOOR_ALPHA[surfaces.floor][index]!,
      wallAlpha = WALL_ALPHA[surfaces.wall][index]!;
    const ceilingAlpha = CEILING_ALPHA[surfaces.ceiling][index]!,
      glassAlpha = GLASS_ALPHA[index]!;
    const boundary =
      floor * floorAlpha +
      wall * wallAlpha +
      glass * glassAlpha +
      floor * ceilingAlpha;
    const air =
      hz === 4000 && volume > AIR_ABSORPTION_VOLUME_THRESHOLD
        ? AIR_4M_4KHZ * volume
        : 0;
    const additional = people * PERSON_ABSORPTION[index]! + air;
    const rates = decayTimes(volume, area, boundary, additional);
    const replacing = (wall * wallAlpha + floor * ceilingAlpha) / available;
    const improvement = PANEL_50MM_ALPHA[index]! - replacing;
    const after = (treatmentArea: number) =>
      decayTimes(
        volume,
        area,
        boundary + treatmentArea * improvement,
        additional,
      ).selected;
    return {
      hz,
      boundary,
      additional,
      air,
      coefficients: [floorAlpha, wallAlpha, ceilingAlpha, glassAlpha],
      personAbsorption: PERSON_ABSORPTION[index]!,
      improvement,
      ...rates,
      after,
    };
  });
  const mid = bands.slice(2, 4);
  const midValues = mid.map((b) => b.selected);
  const mean =
    midValues[0] != null && midValues[1] != null
      ? (midValues[0] + midValues[1]) / 2
      : null;
  // Solve the smallest replacement area for which BOTH mid bands reach the design target.
  const reaches = (area: number) =>
    mid.every((b) => {
      const t = b.after(area);
      return t !== null && t <= surfaces.targetSeconds;
    });
  let treatment: number | null = 0;
  if (!reaches(0)) {
    if (!reaches(available)) treatment = null;
    else {
      let low = 0,
        high = available;
      for (let i = 0; i < 40; i++) {
        const candidate = (low + high) / 2;
        if (reaches(candidate)) high = candidate;
        else low = candidate;
      }
      treatment = high;
    }
  }
  const meanAlpha = mid.reduce((sum, b) => sum + b.boundary, 0) / (2 * area);
  const roomConstant = roomConstantOf(area, meanAlpha);
  return {
    roomConstant,
    criticalDistance: criticalDistanceOf(roomConstant, 2),
    area,
    volume,
    floor,
    wall,
    glass,
    people,
    available,
    bands,
    mean,
    treatment,
    schroeder: mean === null ? null : schroederFrequency(mean, volume),
  };
}
