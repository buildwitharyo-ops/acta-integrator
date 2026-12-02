"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { OrthographicCamera, PCFShadowMap, Vector3 } from "three";
import { dimensions, type RoomDocument } from "@/lib/plan/model";
import { Models } from "./scene/Models";
import { RoomShell } from "./scene/RoomShell";
import styles from "./summary-visual.module.css";

const aspect = 16 / 9;
const outputWidth = 1152;
const ignorePick = () => {};

function overview(document: RoomDocument) {
  const { width, height, depth } = document.room;
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.01, 250);
  const target = new Vector3(0, height / 2, depth / 2);
  camera.position
    .copy(target)
    .add(new Vector3(0.9, 0.91, 1.18).normalize().multiplyScalar(100));
  camera.lookAt(target);
  camera.updateMatrixWorld();
  let left = Infinity,
    right = -Infinity,
    bottom = Infinity,
    top = -Infinity;
  function fit(x: number, y: number, z: number) {
    const point = new Vector3(x, y, z).applyMatrix4(camera.matrixWorldInverse);
    left = Math.min(left, point.x);
    right = Math.max(right, point.x);
    top = Math.max(top, point.y);
    bottom = Math.min(bottom, point.y);
  }
  for (const x of [-width / 2, width / 2])
    for (const y of [-0.22, height]) for (const z of [0, depth]) fit(x, y, z);
  // A room resize can leave equipment beyond the walls. Keep those objects in the report.
  for (const e of document.entities) {
    const size = dimensions(e),
      r = Math.hypot(size.width, size.height, size.depth) / 2;
    const center = new Vector3(e.x, e.y, e.z).applyMatrix4(
      camera.matrixWorldInverse,
    );
    left = Math.min(left, center.x - r);
    right = Math.max(right, center.x + r);
    top = Math.max(top, center.y + r);
    bottom = Math.min(bottom, center.y - r);
  }
  const halfHeight =
    Math.max((top - bottom) / 2, (right - left) / (2 * aspect)) * 1.08;
  const cx = (left + right) / 2,
    cy = (bottom + top) / 2;
  camera.left = cx - halfHeight * aspect;
  camera.right = cx + halfHeight * aspect;
  camera.top = cy + halfHeight;
  camera.bottom = cy - halfHeight;
  camera.updateProjectionMatrix();
  return camera;
}

type Props = { room: RoomDocument; onCapture: (image: string | null) => void };

function CaptureFrame({ room, onCapture }: Props) {
  const camera = useMemo(() => overview(room), [room]);
  const finished = useRef<RoomDocument | null>(null);
  useFrame(({ gl, scene }) => {
    if (finished.current === room) return;
    finished.current = room;
    const previous = gl.debug.onShaderError;
    let invalid = false,
      src: string | null = null;
    gl.debug.onShaderError = () => {
      invalid = true;
    };
    try {
      gl.render(scene, camera);
      // Same turn as render: no preserved drawing buffer or continuous WebGL context is needed.
      if (!invalid && !gl.getContext().isContextLost())
        src = gl.domElement.toDataURL("image/png");
    } catch {
      src = null;
    } finally {
      gl.debug.onShaderError = previous;
    }
    queueMicrotask(() => onCapture(src));
  }, 1);
  const span = Math.max(room.room.width, room.room.depth);
  return (
    <>
      <color attach="background" args={["#dddfd6"]} />
      <hemisphereLight args={["#fff8e8", "#9fada3", 1.3]} />
      <directionalLight
        position={[-span * 0.55, span * 1.1, span * 0.55]}
        intensity={2.9}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0003}
        shadow-normalBias={0.009}
        shadow-camera-left={-span * 1.4}
        shadow-camera-right={span * 1.4}
        shadow-camera-top={span * 1.4}
        shadow-camera-bottom={-span * 1.4}
        shadow-camera-far={span * 5}
      />
      <directionalLight
        position={[span, span * 0.75, span]}
        intensity={0.82}
        color="#e4eef2"
      />
      <RoomShell room={room.room} installedView={false} />
      <Models entities={room.entities} onPick={ignorePick} />
    </>
  );
}

export default function SummaryCapture(props: Props) {
  return (
    <div className={styles.capture} aria-hidden="true">
      <div style={{ width: outputWidth, height: outputWidth / aspect }}>
        <Canvas
          frameloop="demand"
          dpr={1}
          shadows={{ type: PCFShadowMap }}
          gl={{ antialias: true, alpha: false, powerPreference: "low-power" }}
        >
          <CaptureFrame {...props} />
        </Canvas>
      </div>
    </div>
  );
}
