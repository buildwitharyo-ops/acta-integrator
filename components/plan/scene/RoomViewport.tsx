"use client";

import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import {
  Box,
  Grid2X2,
  Layers,
  Maximize,
  Minimize,
  Moon,
  Move,
  PanelRight,
  Sun,
  Video,
} from "lucide-react";
import FloorPlan from "./FloorPlan";
import { PtzControls, type CameraPtzHandler } from "./PtzControls";
import { TCC } from "@/lib/plan/products";
import { projectionGeometry } from "@/lib/plan/geometry";
import { layerColors, layers as choices, type Layer } from "./overlays";
import type { OrbitPose } from "./ThreeRoom";
import type { ViewportProps } from "./types";
import { visibleInk } from "./viewColors";
import styles from "./scene.module.css";

const loadScene = () => lazy(() => import("./ThreeRoom"));

type Mode = "perspective" | "top" | "camera";
class RendererBoundary extends Component<
  { onFailure: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Props = ViewportProps & {
  onCameraPtz: CameraPtzHandler;
  fullscreen: boolean;
  fullscreenButton: RefObject<HTMLButtonElement | null>;
  inspect: boolean;
  onToggleInspector: () => void;
  onToggleFullscreen: () => void;
};

export default function RoomViewport({
  onCameraPtz, fullscreen, fullscreenButton, inspect, onToggleInspector,
  onToggleFullscreen, ...props
}: Props) {
  const { room, selectedId } = props;
  const [dark, setDark] = useState(false);
  useEffect(() => {
    try {
      setDark(localStorage.getItem("acta.plan.roomLighting") === "dark");
    } catch {}
  }, []);
  function toggleLighting() {
    setDark(!dark);
    try {
      localStorage.setItem("acta.plan.roomLighting", dark ? "light" : "dark");
    } catch {}
  }
  const [mode, setMode] = useState<Mode>("perspective");
  const [moving, setMoving] = useState(false);
  const [enabled, setEnabled] = useState<Layer[]>([]);
  const layerMenu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function dismissLayers(e: PointerEvent) {
      const menu = layerMenu.current;
      if (menu?.open && e.target instanceof Node && !menu.contains(e.target))
        menu.open = false;
    }
    document.addEventListener("pointerdown", dismissLayers);
    return () => document.removeEventListener("pointerdown", dismissLayers);
  }, []);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const [cameraId, setCameraId] = useState("");
  const orbit = useRef<OrbitPose | null>(null);
  const previous = useRef<Mode>("perspective");
  const onFailure = useCallback(() => {
    setFailed(true);
    setMode("top");
    setMoving(false);
  }, []);
  const cameras = room.entities.filter((e) => e.kind === "camera");
  const camera = cameras.find((e) => e.id === cameraId) ?? cameras[0];
  const effective = failed || (mode === "camera" && !camera) ? "top" : mode;
  const pov = effective === "camera" ? camera : undefined;
  const [Scene, setScene] = useState(loadScene);
  const unattainable =
    enabled.includes("projection") &&
    room.entities.some((e) => {
      if (e.kind !== "projector") return false;
      const g = projectionGeometry(room, e);
      return g && (!g.supported || !g.withinLensRange);
    });
  const retry = () => {
    setScene(loadScene);
    setAttempt((n) => n + 1);
    setFailed(false);
    setMode("perspective");
  };
  function show(next: Mode) {
    if (next === "camera") {
      if (!camera || failed) return;
      if (effective === "camera") {
        setMode(previous.current);
        return;
      }
      previous.current = effective;
      setCameraId(cameras.find((e) => e.id === selectedId)?.id ?? camera.id);
    }
    if (next === "perspective" && failed) {
      retry();
      return;
    }
    setMode(next);
    setMoving(false);
  }
  return (
    <section
      className={styles.viewport}
      data-lighting={dark ? "dark" : "light"}
      data-presentation={fullscreen ? "expanded" : "inline"}
      aria-label="Room viewport"
      data-view={effective}
      data-testid="room-viewport"
    >
      <div className={styles.toolbar} aria-label="Viewport controls">
        <div className={styles.modes} role="group" aria-label="Room view">
          <button
            type="button"
            aria-pressed={effective === "perspective"}
            onClick={() => show("perspective")}
          >
            <Box size={16} />
            <span>Perspective</span>
          </button>
          <button
            type="button"
            aria-pressed={effective === "top"}
            onClick={() => show("top")}
          >
            <Grid2X2 size={16} />
            <span>Top view</span>
          </button>
          <button
            type="button"
            aria-pressed={effective === "camera"}
            disabled={!camera || failed}
            title={!camera ? "Tambahkan kamera di Equipment" : undefined}
            onClick={() => show("camera")}
          >
            <Video size={16} />
            <span>{effective === "camera" ? "Exit POV" : "Camera POV"}</span>
          </button>
        </div>
        <div
          className={styles.utilities}
          role="group"
          aria-label="Pengaturan tampilan"
        >
          <details
            className={styles.layerMenu}
            ref={layerMenu}
            onBlur={(event) => {
              if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget))
                event.currentTarget.open = false;
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape" && event.currentTarget.open) {
                event.preventDefault();
                event.stopPropagation();
                event.currentTarget.open = false;
                event.currentTarget.querySelector("summary")?.focus();
              }
            }}
          >
            <summary>
              <Layers size={15} />
              <span>Layers</span>
            </summary>
            <div className={styles.layerOptions}>
              {(Object.entries(choices) as [Layer, string][]).map(
                ([key, label]) => (
                  <label key={key}>
                    <input
                      type="checkbox"
                      checked={enabled.includes(key)}
                      onChange={() =>
                        setEnabled((prev) =>
                          prev.includes(key)
                            ? prev.filter((k) => k !== key)
                            : [...prev, key],
                        )
                      }
                    />
                    <span>{label}</span>
                    <i
                      aria-hidden="true"
                      style={{ background: visibleInk(layerColors[key], dark) }}
                    />
                  </label>
                ),
              )}
            </div>
          </details>
          <button
            type="button"
            className={styles.iconButton}
            aria-pressed={dark}
            aria-label="Mode gelap ruang"
            title={dark ? "Terangkan ruang" : "Gelapkan ruang"}
            onClick={toggleLighting}
          >
            {dark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          {fullscreen && (
            <button
              type="button"
              className={styles.iconButton}
              aria-pressed={inspect}
              aria-label="Panel editor"
              title="Panel editor"
              onClick={onToggleInspector}
            >
              <PanelRight size={17} />
            </button>
          )}
          <button
            type="button"
            ref={fullscreenButton}
            className={styles.iconButton}
            aria-label={fullscreen ? "Keluar layar penuh" : "Layar penuh"}
            title={fullscreen ? "Keluar layar penuh" : "Layar penuh"}
            onClick={onToggleFullscreen}
          >
            {fullscreen ? <Minimize size={17} /> : <Maximize size={17} />}
          </button>
        </div>
      </div>
      <div className={styles.stage} data-move={moving} data-pov={!!pov}>
        {effective === "top" && (
          <FloorPlan {...props} layers={enabled} dark={dark} />
        )}
        {!failed && (
          <div
            className={styles.webgl}
            data-hidden={effective === "top"}
            data-pov={!!pov}
            style={
              pov
                ? ({
                    "--sensor-aspect": Number(pov.params.aspect),
                  } as CSSProperties)
                : undefined
            }
          >
            <RendererBoundary key={attempt} onFailure={onFailure}>
              <Suspense
                fallback={
                  effective === "top" ? null : (
                    <div className={styles.loading}>
                      <FloorPlan {...props} layers={enabled} dark={dark} />
                      <span role="status">Memuat tampilan 3D…</span>
                    </div>
                  )
                }
              >
                <Scene
                  {...props}
                  dark={dark}
                  active={effective !== "top"}
                  pov={pov}
                  orbit={orbit}
                  move={moving}
                  layers={enabled}
                  onLost={onFailure}
                />
              </Suspense>
            </RendererBoundary>
          </div>
        )}
        {effective === "perspective" && (
          <button
            type="button"
            className={styles.move}
            aria-pressed={moving}
            onClick={() => setMoving((v) => !v)}
          >
            <Move size={16} /> Move objects
          </button>
        )}
      </div>
      {pov && <PtzControls key={pov.id} camera={pov} cameras={cameras} selectCamera={setCameraId} onCameraPtz={onCameraPtz} />}
      <div className={styles.status}>
        {failed ? (
          <>
            <span role="status">
              Tampilan 3D tidak tersedia. Ruang tetap dapat diedit di denah.
            </span>
            <button type="button" className={styles.retry} onClick={retry}>
              Coba 3D lagi
            </button>
          </>
        ) : pov ? (
          <span>Tanda silang menunjukkan posisi mata peserta.</span>
        ) : (
          <>
            <strong>
              {effective === "top"
                ? "Floor plan"
                : moving
                  ? "Move objects"
                  : "Orbit view"}
            </strong>
            <span>
              {effective === "top" || moving
                ? "Pilih dan geser objek. Posisi presisi tersedia di Equipment."
                : "Geser untuk memutar ruang. Pilih objek untuk mengedit."}
            </span>
          </>
        )}
        {enabled.includes("audio") &&
          room.entities.some((e) => e.profileId === TCC) && (
            <span>
              TCC2 · garis utuh 4 m, putus-putus 5 m (jarak ke pembicara).
            </span>
          )}
        {unattainable && (
          <span role="status">
            Garis merah menandai target di luar posisi atau rentang lensa.
            Periksa analisis proyeksi.
          </span>
        )}
      </div>
    </section>
  );
}
