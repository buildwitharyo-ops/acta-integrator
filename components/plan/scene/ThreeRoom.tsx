"use client";

import { Canvas, type ThreeEvent, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Color,
  Matrix4,
  PerspectiveCamera,
  PCFShadowMap,
  Plane,
  Raycaster,
  Vector2,
  Vector3,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  cameraBasis,
  cameraFrustumAspect,
  degrees,
  moveEntity,
  opticalOrigin,
  verticalFov,
  type Entity,
  type RoomDocument,
} from "@/lib/plan/model";
import { visibleInk } from "./viewColors";
import { Models } from "./Models";
import { RoomShell } from "./RoomShell";
import { overlaySegments, type Layer, type Segment } from "./overlays";
import type { ViewportProps } from "./types";

export type OrbitPose = {
  position: [number, number, number];
  target: [number, number, number];
  roomSize: string;
};
interface ThreeRoomProps extends ViewportProps {
  pov?: Entity;
  active: boolean;
  dark: boolean;
  move: boolean;
  layers: Layer[];
  orbit: React.RefObject<OrbitPose | null>;
  onLost: () => void;
}

function Linework({ segments, dark }: { segments: Segment[]; dark: boolean }) {
  const [positions, colors] = useMemo(() => {
    const points: number[] = [],
      values: number[] = [];
    for (const { a, b, color } of segments) {
      points.push(a.x, a.y, a.z, b.x, b.y, b.z);
      const { r, g, b: blue } = new Color(visibleInk(color, dark));
      values.push(r, g, blue, r, g, blue);
    }
    return [new Float32Array(points), new Float32Array(values)];
  }, [segments, dark]);
  if (!positions.length) return null;
  return (
    <lineSegments renderOrder={2}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <lineBasicMaterial
        vertexColors
        transparent
        opacity={0.87}
        toneMapped={false}
      />
    </lineSegments>
  );
}

function fitView(
  camera: PerspectiveCamera,
  controls: OrbitControls,
  props: ThreeRoomProps,
  aspect: number,
) {
  const { width, height, depth } = props.room.room;
  const key = [width, height, depth].join("/");
  const saved = props.orbit.current;
  camera.up.set(0, 1, 0);
  camera.aspect = aspect;
  camera.fov = 37;
  camera.near = 0.025;
  camera.far = 200;
  camera.zoom = 1;
  if (saved?.roomSize === key) {
    camera.position.fromArray(saved.position);
    controls.target.fromArray(saved.target);
  } else {
    const target = new Vector3(0, height * 0.23, depth / 2);
    const axis = new Vector3(0.84, 0.83, 1.13).normalize();
    // Fit all eight exact room corners in the current viewport, including portrait canvases.
    camera.position.copy(target).add(axis);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    const inv = new Matrix4().copy(camera.matrixWorldInverse);
    const slope = Math.tan((camera.fov * Math.PI) / 360);
    let distance = 0;
    for (const x of [-width / 2, width / 2])
      for (const y of [0, height])
        for (const z of [0, depth]) {
          const p = new Vector3(x, y, z).applyMatrix4(inv);
          distance = Math.max(
            distance,
            1 +
              p.z +
              Math.max(Math.abs(p.x) / (aspect * slope), Math.abs(p.y) / slope),
          );
        }
    camera.position.copy(target).addScaledVector(axis, distance * 1.065);
    controls.target.copy(target);
  }
  camera.updateProjectionMatrix();
  controls.update();
  return key;
}

function CameraRig(props: ThreeRoomProps) {
  const { camera, gl, size, invalidate } = useThree();
  const latest = useRef(props);
  latest.current = props;
  const control = useRef<OrbitControls | null>(null);
  const pov = props.pov;
  const { width, height, depth } = props.room.room;
  useLayoutEffect(() => {
    if (
      !(camera instanceof PerspectiveCamera) ||
      size.width < 1 ||
      size.height < 1
    )
      return;
    if (pov) {
      const origin = opticalOrigin(pov);
      const { right, up, axis } = cameraBasis(pov);
      camera.position.set(origin.x, origin.y, origin.z);
      // Three's local Z points behind the lens. Using the full optical frame also
      // preserves roll when steering a pitched mount or looking straight up.
      const orientation = new Matrix4().makeBasis(
        new Vector3(right.x, right.y, right.z),
        new Vector3(up.x, up.y, up.z),
        new Vector3(-axis.x, -axis.y, -axis.z),
      );
      camera.quaternion.setFromRotationMatrix(orientation);
      camera.fov = degrees(verticalFov(pov));
      camera.aspect = cameraFrustumAspect(pov);
      camera.zoom = 1;
      camera.near = 0.015;
      camera.far = 100;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      invalidate();
      return;
    }
    const controls = new OrbitControls(camera, gl.domElement);
    control.current = controls;
    controls.enableDamping = false;
    controls.enablePan = false;
    controls.minDistance = 0.45;
    controls.maxDistance = 95;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.enabled = !latest.current.move && latest.current.active;
    const key = fitView(
      camera,
      controls,
      latest.current,
      size.width / size.height,
    );
    const changed = () => {
      latest.current.orbit.current = {
        position: camera.position.toArray(),
        target: controls.target.toArray(),
        roomSize: key,
      };
      invalidate();
    };
    controls.addEventListener("change", changed);
    invalidate();
    return () => {
      controls.removeEventListener("change", changed);
      controls.dispose();
      control.current = null;
    };
  }, [
    camera,
    gl,
    size.width,
    size.height,
    pov,
    width,
    height,
    depth,
    invalidate,
  ]);
  useEffect(() => {
    if (control.current) control.current.enabled = !props.move && props.active;
  }, [props.move, props.active]);
  // R3F runs this scene's layout effects before it activates the root and draws its first frame.
  useLayoutEffect(() => {
    const debug = gl.debug;
    const wasChecking = debug.checkShaderErrors;
    const previous = debug.onShaderError;
    let active = true;
    let reported = false;
    function shaderFailed() {
      if (reported) return;
      reported = true;
      // Multiple materials may fail in the same frame. Leave Three's render stack before
      // switching to the editable floor plan and disposing the canvas.
      queueMicrotask(() => {
        if (active) latest.current.onLost();
      });
    }
    debug.checkShaderErrors = true;
    debug.onShaderError = shaderFailed;
    return () => {
      active = false;
      if (debug.onShaderError === shaderFailed) {
        debug.onShaderError = previous;
        debug.checkShaderErrors = wasChecking;
      }
    };
  }, [gl]);
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (e: Event) => {
      e.preventDefault();
      latest.current.onLost();
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => canvas.removeEventListener("webglcontextlost", lost);
  }, [gl]);
  return null;
}

type Gesture = {
  id: string;
  pointer: number;
  sx: number;
  sy: number;
  plane: Plane;
  offset: Vector3;
  move: boolean;
};
function World(props: ThreeRoomProps) {
  const { room, selectedId, pov, active, layers } = props;
  const { gl, camera, invalidate } = useThree();
  const latest = useRef(props);
  latest.current = props;
  const gesture = useRef<Gesture | null>(null);
  const [preview, setPreview] = useState<RoomDocument | null>(null);
  const shown = preview ?? room;
  const entities = useMemo(
    () => shown.entities.filter((e) => e.id !== pov?.id),
    [shown.entities, pov?.id],
  );
  const segments = useMemo(
    () => overlaySegments(shown, layers, pov),
    [shown, layers, pov],
  );
  function pick(event: ThreeEvent<PointerEvent>, id: string) {
    event.stopPropagation();
    if (!active || pov || gesture.current || event.button !== 0) return;
    const entity = room.entities.find((e) => e.id === id);
    if (!entity) return;
    // Drag the grabbed surface at its real height so it stays under the pointer.
    const plane = new Plane(new Vector3(0, 1, 0), -event.point.y);
    const hit = event.ray.intersectPlane(plane, new Vector3());
    if (!hit) return;
    gesture.current = {
      id,
      pointer: event.pointerId,
      sx: event.clientX,
      sy: event.clientY,
      plane,
      offset: new Vector3(entity.x, entity.y, entity.z).sub(hit),
      move: props.move,
    };
    if (props.move) {
      gl.domElement.setPointerCapture(event.pointerId);
      props.onSelect(id);
    }
  }
  useEffect(() => {
    const ray = new Raycaster();
    const resolve = (event: PointerEvent, g: Gesture) => {
      const r = gl.domElement.getBoundingClientRect();
      if (!r.width || !r.height) return null;
      ray.setFromCamera(
        new Vector2(
          ((event.clientX - r.left) * 2) / r.width - 1,
          1 - ((event.clientY - r.top) * 2) / r.height,
        ),
        camera,
      );
      const p = ray.ray.intersectPlane(g.plane, new Vector3());
      if (!p) return null;
      p.add(g.offset);
      return moveEntity(latest.current.room, g.id, { x: p.x, z: p.z });
    };
    const during = (e: PointerEvent) => {
      const g = gesture.current;
      if (
        !g?.move ||
        g.pointer !== e.pointerId ||
        Math.hypot(e.clientX - g.sx, e.clientY - g.sy) < 3
      )
        return;
      setPreview(resolve(e, g));
    };
    const finish = (e: PointerEvent) => {
      const g = gesture.current;
      if (!g || e.pointerId !== g.pointer) return;
      gesture.current = null;
      setPreview(null);
      const moved = Math.hypot(e.clientX - g.sx, e.clientY - g.sy) >= 3;
      if (e.type === "pointercancel" || (moved && !g.move)) return;
      if (!g.move) latest.current.onSelect(g.id);
      if (moved) {
        const result = resolve(e, g)?.entities.find(
          (entity) => entity.id === g.id,
        );
        if (result) latest.current.onMove(g.id, result.x, result.z);
      }
    };
    window.addEventListener("pointermove", during);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    return () => {
      window.removeEventListener("pointermove", during);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      gesture.current = null;
    };
  }, [camera, gl]);
  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate]);
  const span = Math.max(room.room.width, room.room.depth);
  const { dark } = props;
  return (
    <>
      <color attach="background" args={[dark ? "#171e1e" : "#d7dbd2"]} />
      <hemisphereLight
        args={dark ? ["#c9d9f1", "#748983", 0.85] : ["#fff8e8", "#9fada3", 1.3]}
      />
      <directionalLight
        position={[-span * 0.55, span * 1.1, span * 0.55]}
        color={dark ? "#f8daba" : "#ffffff"}
        intensity={dark ? 1.8 : 2.9}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0003}
        shadow-normalBias={0.009}
        shadow-radius={2.2}
        shadow-camera-left={-span * 1.4}
        shadow-camera-right={span * 1.4}
        shadow-camera-top={span * 1.4}
        shadow-camera-bottom={-span * 1.4}
        shadow-camera-far={span * 5}
      />
      <directionalLight
        position={[span, 0.75 * span, span]}
        intensity={dark ? 0.84 : 0.82}
        color={dark ? "#afcee7" : "#e4eef2"}
      />
      <RoomShell room={room.room} installedView={!!pov} dark={dark} />
      <Models
        entities={entities}
        onPick={pick}
        selectedId={pov ? null : selectedId}
      />
      <Linework segments={segments} dark={dark} />
      <CameraRig {...props} />
    </>
  );
}

export default function ThreeRoom(props: ThreeRoomProps) {
  const compact =
    typeof window !== "undefined" &&
    window.matchMedia("(max-width: 760px), (pointer: coarse)").matches;
  return (
    <Canvas
      shadows={compact ? false : { type: PCFShadowMap }}
      dpr={compact ? 1 : [1, 1.5]}
      frameloop={props.active ? "demand" : "never"}
      gl={{ antialias: true, powerPreference: "low-power", alpha: false }}
      camera={{ fov: 37, near: 0.025, far: 200 }}
      aria-label={
        props.pov
          ? "Installed camera perspective"
          : "Interactive 3D meeting room"
      }
    >
      <World {...props} />
    </Canvas>
  );
}
