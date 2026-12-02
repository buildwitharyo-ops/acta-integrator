"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { useThree } from "@react-three/fiber";
import {
  Color,
  Euler,
  InstancedMesh,
  Matrix4,
  Quaternion,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { extend } from "@react-three/fiber";
import { useFinish } from "./materials";
import {
  aspectRatio,
  fitRatio,
  type AspectId,
} from "@/components/learn/alat/ukuran-layar/calc";
import { cameraMountPose } from "@/lib/plan/ptz";
import { dimensions, displayImageSize, type Entity } from "@/lib/plan/model";

import { DRIVE, TCC, WAF } from "@/lib/plan/products";

const RoundedBox = extend(RoundedBoxGeometry);
type Vec = [number, number, number];
type Part = {
  geometry: "round" | "cylinder" | "ball" | "plane";
  finish: keyof typeof finishes;
  pos: Vec;
  size: Vec;
  rot?: Vec;
  joint?: "pan" | "head";
};
const finishes = {
  slide: ["#ffffff", 0.7, 0],
  shadow: ["#ffffff", 1, 0],
  oak: ["#b78b5e", 0.57, 0.05],
  edge: ["#936e4e", 0.63, 0.06],
  fabric: ["#546c68", 0.91, 0.01],
  fabricBack: ["#415653", 0.87, 0.02],
  metal: ["#565d59", 0.44, 0.42],
  dark: ["#242d2e", 0.56, 0.12],
  shell: ["#e1e0d6", 0.56, 0.1],
  image: ["#deded3", 0.85, 0],
  panel: ["#183134", 0.29, 0.22],
  glass: ["#33565d", 0.16, 0.31],
  vent: ["#747d76", 0.72, 0.09],
  led: ["#d5a047", 0.5, 0.2],
} as const;
function part(
  geometry: Part["geometry"],
  finish: Part["finish"],
  pos: Vec,
  size: Vec,
  rot?: Vec,
  joint?: Part["joint"],
): Part {
  return { geometry, finish, pos, size, rot, joint };
}
// Normalized physical envelopes. The world transform and engineering dimensions come from the document.
function pieces(e: Entity): Part[] {
  switch (e.kind) {
    case "table": {
      const oval = e.params.shape === "oval";
      return [
        part(oval ? "cylinder" : "round", "oak", [0, 0.465, 0], [1, 0.07, 1]),
        ...[-1, 1].flatMap((sign) => [
          part("round", "metal", [0, -0.01, sign * 0.29], [0.58, 0.87, 0.048]),
          part("round", "metal", [0, -0.468, sign * 0.29], [0.7, 0.055, 0.11]),
        ]),
        part("round", "edge", [0, 0.255, 0], [0.15, 0.23, 0.6]),
        part("round", "metal", [0, 0.501, 0], [0.1, 0.008, 0.09]),
      ];
    }
    case "chair":
      return [
        part("round", "fabric", [0, -0.005, 0.065], [0.93, 0.12, 0.82]),
        part(
          "round",
          "fabricBack",
          [0, 0.235, -0.383],
          [0.86, 0.51, 0.13],
          [-0.12, 0, 0],
        ),
        part(
          "round",
          "fabric",
          [0, 0.245, -0.32],
          [0.79, 0.42, 0.06],
          [-0.12, 0, 0],
        ),
        part("cylinder", "metal", [0, -0.255, 0], [0.13, 0.42, 0.13]),
        ...[-1, 1].flatMap((sign) => [
          part(
            "round",
            "metal",
            [sign * 0.45, 0.055, 0.005],
            [0.05, 0.19, 0.09],
          ),
          part("round", "dark", [sign * 0.45, 0.16, 0.015], [0.1, 0.045, 0.5]),
        ]),
        ...Array.from({ length: 5 }, (_, i) => {
          const a = (i * Math.PI * 2) / 5;
          return part(
            "round",
            "metal",
            [Math.sin(a) * 0.21, -0.455, Math.cos(a) * 0.21],
            [0.072, 0.065, 0.48],
            [0, a, 0],
          );
        }),
      ];
    case "display": {
      const panel = e.params.aspect as AspectId,
        content = e.params.contentAspect as AspectId;
      const height = fitRatio(panel, content),
        width = (height * aspectRatio(content)) / aspectRatio(panel);
      if (e.profileId === WAF) {
        const cabinet = dimensions(e);
        const active = displayImageSize(e);
        const screenW = active.width / cabinet.width;
        const screenH = active.height / cabinet.height;
        return [
          part("round", "dark", [0, 0, -0.015], [1, 1, 0.97]),
          part("plane", "panel", [0, 0, 0.49], [screenW, screenH, 1]),
          part("plane", "slide", [0, 0, 0.5], [width * screenW, height * screenH, 1]),
        ];
      }
      return [
        part("plane", "slide", [0, 0, 0.5], [width, height, 1]),
        part("round", "dark", [0, 0, -0.025], [1, 1, 0.93]),
        part("round", "panel", [0, 0.002, 0.465], [0.988, 0.977, 0.067]),
        part("round", "led", [0.42, -0.488, 0.49], [0.012, 0.003, 0.018]),
      ];
    }
    case "screen":
      return [
        part("round", "dark", [0, 0, -0.13], [1, 1, 0.74]),
        part("plane", "image", [0, 0, 0.5], [1, 1, 1]),
      ];
    case "camera":
      if (e.profileId === DRIVE) {
        return [
          part("round", "shell", [0, -0.36, -0.025], [1, 0.28, 0.95]),
          part("cylinder", "metal", [0, -0.19, -0.02], [0.79, 0.11, 0.7], undefined, "pan"),
          ...[-1, 1].map((side) =>
            part("round", "shell", [side * 0.393, 0.05, -0.015], [0.125, 0.5, 0.5], undefined, "pan"),
          ),
          part("ball", "shell", [0, 0.14, -0.075], [0.77, 0.72, 0.8], undefined, "head"),
          part("cylinder", "metal", [0, 0, 0.25], [0.61, 0.47, 0.61], [Math.PI / 2, 0, 0], "head"),
          part("cylinder", "glass", [0, 0, 0.484], [0.43, 0.032, 0.43], [Math.PI / 2, 0, 0], "head"),
        ];
      }
      return [
        part("round", "dark", [0, -0.35, -0.02], [0.98, 0.3, 0.84]),
        part("ball", "metal", [0, 0.04, -0.09], [0.82, 0.82, 0.72], undefined, "head"),
        part(
          "cylinder",
          "dark",
          [0, 0, 0.23],
          [0.57, 0.43, 0.58],
          [Math.PI / 2, 0, 0],
          "head",
        ),
        part(
          "cylinder",
          "glass",
          [0, 0, 0.4775],
          [0.4, 0.045, 0.42],
          [Math.PI / 2, 0, 0],
          "head",
        ),
      ];
    case "projector":
      return [
        part("round", "shell", [0, 0, -0.015], [1, 1, 0.96]),
        part(
          "cylinder",
          "dark",
          [0, 0, 0.447],
          [0.27, 0.105, 0.64],
          [Math.PI / 2, 0, 0],
        ),
        part(
          "cylinder",
          "glass",
          [0, 0, 0.493],
          [0.205, 0.014, 0.5],
          [Math.PI / 2, 0, 0],
        ),
        ...Array.from({ length: 6 }, (_, i) =>
          part(
            "round",
            "vent",
            [-0.44 + i * 0.045, -0.01, 0.467],
            [0.016, 0.42, 0.009],
          ),
        ),
      ];
    case "tableMic":
      return [
        part("cylinder", "dark", [0, -0.045, 0], [1, 0.85, 1]),
        part("cylinder", "metal", [0, 0.4, 0], [0.77, 0.16, 0.77]),
        part("cylinder", "led", [0, 0.49, 0], [0.12, 0.015, 0.12]),
      ];
    case "ceilingMic":
    case "speaker":
      if (e.profileId === TCC) {
        return [
          part("round", "shell", [0, 0.035, 0], [1, 0.93, 1]),
          part("round", "shell", [0, -0.455, 0], [0.98, 0.09, 0.98]),
          ...[-1, 1].flatMap((x) => [-1, 1].map((z) =>
            part("round", "vent", [x * 0.453, -0.49, z * 0.453], [0.034, 0.02, 0.034]),
          )),
        ];
      }
      return [
        part("cylinder", "shell", [0, 0.06, 0], [1, 0.88, 1]),
        part("cylinder", "vent", [0, -0.395, 0], [0.81, 0.1, 0.81]),
        part(
          "cylinder",
          "shell",
          [0, -0.465, 0],
          [
            e.kind === "speaker" ? 0.22 : 0.54,
            0.065,
            e.kind === "speaker" ? 0.22 : 0.54,
          ],
        ),
      ];
  }
}
type Batch = {
  geometry: Part["geometry"];
  finish: Part["finish"];
  matrices: Matrix4[];
  ids: string[];
};
function batches(entities: Entity[]) {
  const groups = new Map<string, Batch>();
  const pos = new Vector3(),
    scale = new Vector3(),
    rotation = new Quaternion(),
    angles = new Euler(),
    local = new Matrix4();
  for (const e of entities) {
    const { width, height, depth } = dimensions(e);
    const pitch = e.kind === "camera" || e.kind === "projector" ? e.pitch : 0;
    const ptz = e.kind === "camera" ? cameraMountPose(e) : null;
    const mount = new Matrix4().compose(
      pos.set(e.x, e.y, e.z),
      rotation.setFromEuler(angles.set(-pitch, e.yaw, ptz?.roll ?? 0, "YXZ")),
      scale.set(1, 1, 1),
    );
    // Motor axes are local to the physical mount. Scale each rigid subassembly in
    // metres before rotating it so a turning lens stays round and keeps its offset.
    let yoke = mount;
    let head = mount;
    if (ptz) {
      const { pan, tilt } = ptz;
      yoke = mount.clone().multiply(new Matrix4().makeRotationY(-pan));
      head = yoke.clone().multiply(new Matrix4().makeRotationX(-tilt));
      yoke.scale(scale.set(width, height, depth));
      head.scale(scale);
    }
    mount.scale(scale.set(width, height, depth));
    const parts = pieces(e);
    if (e.kind === "chair" || e.kind === "table")
      parts.push(
        part(
          "plane",
          "shadow",
          [0, -0.5 + 0.006 / height, 0],
          [1.35, 1.36, 1],
          [-Math.PI / 2, 0, 0],
        ),
      );
    for (const p of parts) {
      const key = p.geometry + p.finish;
      const batch = groups.get(key) ?? {
        geometry: p.geometry,
        finish: p.finish,
        matrices: [],
        ids: [],
      };
      const [rx, ry, rz] = p.rot ?? [0, 0, 0];
      local.compose(
        pos.fromArray(p.pos),
        rotation.setFromEuler(angles.set(rx, ry, rz, "XYZ")),
        scale.fromArray(p.size),
      );
      const frame = p.joint === "head" ? head : p.joint === "pan" ? yoke : mount;
      batch.matrices.push(frame.clone().multiply(local));
      batch.ids.push(e.id);
      groups.set(key, batch);
    }
  }
  return Array.from(groups.entries());
}
type PickEvent = (event: ThreeEvent<PointerEvent>, id: string) => void;
function BatchMesh({
  batch,
  onPick,
  selectedId,
}: {
  batch: Batch;
  onPick: PickEvent;
  selectedId?: string | null;
}) {
  const ref = useRef<InstancedMesh>(null);
  const invalidate = useThree((s) => s.invalidate);
  const count = batch.matrices.length;
  const [color, roughness, metalness] = finishes[batch.finish];
  const finish = batch.finish;
  const shadow = finish === "shadow";
  const tintable = !shadow && finish !== "slide";
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    batch.matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    invalidate();
  }, [batch, invalidate]);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh || !tintable) return;
    const base = new Color(color);
    const selected = base.clone().lerp(new Color("#c78736"), 0.38);
    batch.ids.forEach((id, i) =>
      mesh.setColorAt(i, id === selectedId ? selected : base),
    );
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    invalidate();
  }, [batch.ids, color, selectedId, tintable, invalidate]);
  const map = useFinish(
    finish === "oak" ||
      finish === "fabric" ||
      finish === "slide" ||
      finish === "shadow"
      ? finish
      : null,
  );
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, count]}
      castShadow={!shadow}
      receiveShadow={!shadow}
      onPointerDown={
        shadow
          ? undefined
          : (event) => {
              if (event.instanceId !== undefined)
                onPick(event, batch.ids[event.instanceId]!);
            }
      }
    >
      {batch.geometry === "plane" ? (
        <planeGeometry />
      ) : batch.geometry === "round" ? (
        <RoundedBox args={[1, 1, 1, 2, 0.055]} />
      ) : batch.geometry === "ball" ? (
        <sphereGeometry args={[0.5, 16, 12]} />
      ) : (
        <cylinderGeometry args={[0.5, 0.5, 1, 32]} />
      )}
      {shadow || finish === "slide" ? (
        <meshBasicMaterial
          map={map}
          color={shadow && !map ? "#5f655c" : color}
          polygonOffset={finish === "slide"}
          polygonOffsetFactor={-3}
          polygonOffsetUnits={-3}
          transparent={shadow}
          opacity={shadow && !map ? 0.1 : 1}
          depthWrite={!shadow}
          toneMapped={false}
        />
      ) : (
        <meshStandardMaterial
          map={map}
          roughness={roughness}
          metalness={metalness}
        />
      )}
    </instancedMesh>
  );
}
export function Models({
  entities,
  onPick,
  selectedId,
}: {
  entities: Entity[];
  onPick: PickEvent;
  selectedId?: string | null;
}) {
  const groups = useMemo(() => batches(entities), [entities]);
  return (
    <>
      {groups.map(([key, batch]) => (
        <BatchMesh
          key={key}
          batch={batch}
          onPick={onPick}
          selectedId={selectedId}
        />
      ))}
    </>
  );
}
