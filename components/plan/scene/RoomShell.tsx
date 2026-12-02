import { Color } from "three";
import { useMemo } from "react";
import { useFinish } from "./materials";
import type { Room } from "@/lib/plan/model";

const floorColor = {
  keramik: "#d2d0c6",
  vinyl: "#b6ada1",
  kayu: "#b59674",
  "karpet-tipis": "#afb4a8",
  "karpet-tebal": "#929c91",
};
const wallColor = {
  bata: "#b99a8c",
  beton: "#bcbbb3",
  gypsum: "#e2dbcb",
  "kayu-lapis": "#bc9e75",
  gorden: "#a5a89a",
  "panel-akustik": "#b8b8a8",
};

// Visual convention only: distribute glazing over the left, right, rear, then front wall.
// The acoustic calculation uses the document's total replacement area and does not depend on this illustrative location.
function WindowBand({
  area,
  length,
  height,
  dark,
}: {
  area: number;
  length: number;
  height: number;
  dark: boolean;
}) {
  const map = useFinish("glass");
  const glassHeight = Math.min(
    height,
    Math.max(height * 0.5, area / (length * 0.88)),
  );
  const width = Math.min(length, area / glassHeight);
  const y = 0.05 * height;
  const panes = Math.max(1, Math.ceil(width / 1.25));
  return (
    <group position={[0, y, 0.011]}>
      <mesh>
        <planeGeometry args={[width + 0.055, glassHeight + 0.055]} />
        <meshStandardMaterial color="#777f79" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0, 0.001]}>
        <planeGeometry args={[width, glassHeight]} />
        <meshBasicMaterial
          map={map}
          color={dark ? "#7794a1" : map ? "#ffffff" : "#bdcfcf"}
          toneMapped={false}
        />
      </mesh>
      {Array.from({ length: panes - 1 }, (_, i) => (
        <mesh
          key={i}
          position={[-width / 2 + ((i + 1) * width) / panes, 0, 0.003]}
        >
          <planeGeometry args={[0.032, glassHeight]} />
          <meshStandardMaterial color="#818981" roughness={0.58} />
        </mesh>
      ))}
      <mesh position={[0, -glassHeight / 2 - 0.024, 0.004]}>
        <planeGeometry args={[width + 0.11, 0.06]} />
        <meshStandardMaterial color="#c7c6b7" roughness={0.63} />
      </mesh>
    </group>
  );
}

export function RoomShell({
  room,
  installedView,
  dark = false,
}: {
  room: Room;
  installedView: boolean;
  dark?: boolean;
}) {
  const { width: w, height: h, depth: d, surfaces } = room;
  const finish = (color: string, night: number) =>
    dark ? new Color(color).multiplyScalar(night) : color;
  const grid = useMemo(() => {
    const points: number[] = [];
    const pitch = surfaces.floor === "kayu" ? 0.22 : 0.75;
    for (let x = -w / 2 + pitch; x < w / 2 - 0.01; x += pitch)
      points.push(x, 0.002, 0, x, 0.002, d);
    if (surfaces.floor !== "kayu")
      for (let z = 0.75; z < d - 0.01; z += 0.75)
        points.push(-w / 2, 0.002, z, w / 2, 0.002, z);
    return new Float32Array(points);
  }, [w, d, surfaces.floor]);
  const walls = [
    { p: [0, h / 2, 0] as const, angle: 0, length: w },
    { p: [0, h / 2, d] as const, angle: Math.PI, length: w },
    { p: [-w / 2, h / 2, d / 2] as const, angle: Math.PI / 2, length: d },
    { p: [w / 2, h / 2, d / 2] as const, angle: -Math.PI / 2, length: d },
  ];
  const areas = [0, 0, 0, 0];
  let remaining = surfaces.windowArea;
  for (const i of [2, 3, 1, 0]) {
    areas[i] = Math.max(0, Math.min(remaining, walls[i]!.length * h));
    remaining -= areas[i]!;
  }
  return (
    <group>
      <mesh position={[0, -0.132, d / 2]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.055, 0.16, d + 0.055]} />
        <meshStandardMaterial color={finish("#9a9e92", 0.36)} roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.034, d / 2]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.035, 0.066, d + 0.035]} />
        <meshStandardMaterial
          color={finish(floorColor[surfaces.floor], 0.35)}
          roughness={0.92}
        />
      </mesh>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[grid, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          color={dark ? "#a5b6a8" : "#81877d"}
          transparent
          opacity={dark ? 0.2 : 0.14}
        />
      </lineSegments>
      {walls.map(({ p, angle, length }, i) => (
        <group key={i} position={p} rotation={[0, angle, 0]}>
          {areas[i]! > 0.002 && (
            <WindowBand
              area={areas[i]!}
              length={length}
              height={h}
              dark={dark}
            />
          )}
          <mesh receiveShadow>
            <planeGeometry args={[length, h]} />
            <meshStandardMaterial
              color={finish(wallColor[surfaces.wall], 0.37)}
              roughness={0.88}
            />
          </mesh>
          <mesh position={[0, -h / 2 + 0.045, 0.002]}>
            <planeGeometry args={[length, 0.09]} />
            <meshStandardMaterial
              color={finish("#aaa99c", 0.4)}
              roughness={0.84}
            />
          </mesh>
        </group>
      ))}
      {installedView && (
        <mesh
          position={[0, h, d / 2]}
          rotation={[Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[w, d]} />
          <meshStandardMaterial
            color={finish(
              surfaces.ceiling === "beton" ? "#bdbdb3" : "#eeeae1",
              0.42,
            )}
          />
        </mesh>
      )}
      <mesh
        position={[0, -0.217, d / 2]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial
          color={dark ? "#293331" : "#e0dfd3"}
          roughness={1}
        />
      </mesh>
    </group>
  );
}
