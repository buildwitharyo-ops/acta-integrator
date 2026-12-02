import { useEffect, useRef } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Focus,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  cameraPtz,
  cameraPtzLimits,
  degrees,
  horizontalFov,
  radians,
  verticalFov,
  type CameraPtz,
  type Entity,
} from "@/lib/plan/model";
import { DRIVE, productProfile } from "@/lib/plan/products";
import { PtzJog } from "./PtzJog";
import styles from "./ptz.module.css";

export type PtzPhase = "preview" | "commit" | "cancel";
export type CameraPtzHandler = (
  id: string,
  change: Partial<CameraPtz>,
  phase: PtzPhase,
) => void;
const display = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
const rangeKeys = new Set([
  "ArrowLeft",
  "ArrowRight",
  "ArrowDown",
  "ArrowUp",
  "PageDown",
  "PageUp",
  "Home",
  "End",
]);

interface SliderProps {
  label: string;
  value: number;
  low: number;
  high: number;
  unit: string;
  vertical?: boolean;
  onValue: (value: number, phase: PtzPhase) => void;
}

function PtzSlider({
  label,
  value,
  low,
  high,
  unit,
  vertical,
  onValue,
}: SliderProps) {
  const session = useRef<{
    source: number | "key";
    value: number;
    changed: boolean;
    cancelled: boolean;
  } | null>(null);
  const latestHandler = useRef(onValue);
  latestHandler.current = onValue;
  useEffect(
    () => () => {
      const active = session.current;
      if (active?.changed && !active.cancelled)
        latestHandler.current(active.value, "cancel");
    },
    [],
  );

  function begin(source: number | "key") {
    if (!session.current)
      session.current = { source, value, changed: false, cancelled: false };
  }
  function change(next: number) {
    const active = session.current;
    if (active?.cancelled) return;
    if (active) {
      active.value = next;
      active.changed = true;
    }
    onValue(next, active ? "preview" : "commit");
  }
  function finish(source: number | "key", cancel = false) {
    const active = session.current;
    if (active?.source !== source) return;
    session.current = null;
    if (active.changed && !active.cancelled)
      onValue(active.value, cancel ? "cancel" : "commit");
  }
  const formatted = display.format(value) + unit;
  return (
    <input
      className={vertical ? styles.zoomSlider : styles.angleSlider}
      aria-label={label}
      aria-orientation={vertical ? "vertical" : "horizontal"}
      type="range"
      min={low}
      max={high}
      step={0.1}
      value={value}
      aria-valuetext={formatted}
      title={`${display.format(low)}${unit} hingga ${display.format(high)}${unit}`}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        begin(event.pointerId);
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onChange={(event) => change(event.currentTarget.valueAsNumber)}
      onPointerUp={(event) => finish(event.pointerId)}
      onPointerCancel={(event) => finish(event.pointerId, true)}
      onLostPointerCapture={(event) => finish(event.pointerId, true)}
      onKeyDown={(event) => {
        const active = session.current;
        if (event.key === "Escape" && active) {
          event.preventDefault();
          event.stopPropagation();
          if (active.changed && !active.cancelled)
            onValue(active.value, "cancel");
          active.cancelled = true;
          if (active.source === "key") session.current = null;
        } else if (rangeKeys.has(event.key)) begin("key");
      }}
      onKeyUp={(event) => {
        if (rangeKeys.has(event.key)) finish("key");
      }}
      onBlur={() => finish("key")}
    />
  );
}

export function PtzControls({
  camera,
  cameras,
  selectCamera,
  onCameraPtz,
}: {
  camera: Entity;
  cameras: Entity[];
  selectCamera: (id: string) => void;
  onCameraPtz: CameraPtzHandler;
}) {
  const shot = cameraPtz(camera);
  const bounds = cameraPtzLimits(camera);
  const named = camera.profileId === DRIVE;
  const name = (entity: Entity) =>
    productProfile(entity)?.name ?? "Kamera generik";
  const toSliderDegrees = (angle: number) =>
    Math.round(degrees(angle) * 10) / 10;
  // Finer nudges at tele keep the subject in view. These are operator-selected simulator speeds.
  const angleStep = Math.max(0.1, Math.round(50 / shot.zoom) / 10);
  const estimated = named && shot.zoom > 1 && shot.zoom < 20;
  const pan = toSliderDegrees(shot.pan),
    tilt = toSliderDegrees(shot.tilt);
  const panMin = toSliderDegrees(bounds.panMin),
    panMax = toSliderDegrees(bounds.panMax);
  const tiltMin = toSliderDegrees(bounds.tiltMin),
    tiltMax = toSliderDegrees(bounds.tiltMax);
  const steerPan = (v: number, phase: PtzPhase) =>
    onCameraPtz(camera.id, { pan: radians(v) }, phase);
  const steerTilt = (v: number, phase: PtzPhase) =>
    onCameraPtz(camera.id, { tilt: radians(v) }, phase);
  const zoom = (v: number, phase: PtzPhase) =>
    onCameraPtz(camera.id, { zoom: v }, phase);
  return (
    <section className={styles.controls} aria-label="Kontrol PTZ">
      <div className={styles.remote}>
        <div role="group" aria-label="Arah kamera" className={styles.dial}>
          <PtzJog
            className={styles.up}
            label="Tilt ke atas"
            icon={<ChevronUp />}
            value={tilt}
            stop={tiltMax}
            step={angleStep}
            speed={15 / shot.zoom}
            onValue={steerTilt}
          />
          <PtzJog
            className={styles.left}
            label="Pan ke kiri"
            icon={<ChevronLeft />}
            value={pan}
            stop={panMin}
            step={-angleStep}
            speed={30 / shot.zoom}
            onValue={steerPan}
          />
          <button
            className={styles.home}
            type="button"
            aria-label="Home PTZ"
            title="Home PTZ · kembali ke 0°, zoom 1×"
            onClick={() =>
              onCameraPtz(camera.id, { pan: 0, tilt: 0, zoom: 1 }, "commit")
            }
          >
            <Focus size={15} aria-hidden="true" />
          </button>
          <PtzJog
            className={styles.right}
            label="Pan ke kanan"
            icon={<ChevronRight />}
            value={pan}
            stop={panMax}
            step={angleStep}
            speed={30 / shot.zoom}
            onValue={steerPan}
          />
          <PtzJog
            className={styles.down}
            label="Tilt ke bawah"
            icon={<ChevronDown />}
            value={tilt}
            stop={tiltMin}
            step={-angleStep}
            speed={15 / shot.zoom}
            onValue={steerTilt}
          />
        </div>
        <div role="group" aria-label="Kontrol zoom" className={styles.rail}>
          <PtzJog
            label="Perbesar zoom"
            icon={<ZoomIn />}
            value={shot.zoom}
            stop={bounds.zoomMax}
            step={1}
            onValue={zoom}
          />
          <PtzSlider
            label={named ? "Zoom optik" : "Zoom simulasi"}
            value={shot.zoom}
            low={bounds.zoomMin}
            high={bounds.zoomMax}
            unit="×"
            vertical
            onValue={zoom}
          />
          <PtzJog
            label="Perkecil zoom"
            icon={<ZoomOut />}
            value={shot.zoom}
            stop={bounds.zoomMin}
            step={-1}
            onValue={zoom}
          />
        </div>
      </div>
      <div className={styles.info}>
        <div className={styles.identity}>
          <strong>Kontrol PTZ</strong>
          {cameras.length > 1 ? (
            <select
              aria-label="Installed camera"
              value={camera.id}
              onChange={(event) => selectCamera(event.target.value)}
            >
              {cameras.map((item, i) => (
                <option key={item.id} value={item.id}>
                  {i + 1} · {name(item)}
                </option>
              ))}
            </select>
          ) : named ? (
            <a
              className={styles.source}
              href="https://drive.google.com/file/d/1nc-InNaiY41Xp1CBYCutmmQCJ-x0hlaI/view"
              target="_blank"
              rel="noreferrer"
              title="Datasheet Telycam Drive+ SE"
            >
              {name(camera)}
            </a>
          ) : (
            <span>{name(camera)}</span>
          )}
        </div>
        <div className={styles.readout}>
          <dl>
            <div>
              <dt>Pan</dt>
              <dd>{display.format(pan)}°</dd>
            </div>
            <div>
              <dt>Tilt</dt>
              <dd>{display.format(tilt)}°</dd>
            </div>
            <div>
              <dt>Zoom</dt>
              <dd>{display.format(shot.zoom)}×</dd>
            </div>
          </dl>
          {camera.inverted && <p>Terbalik · gambar dikoreksi</p>}
          <p>
            {estimated
              ? "FoV estimasi"
              : named
                ? "FoV pabrikan"
                : "FoV simulasi"}{" "}
            <span className={styles.fovAxes}>(H × V)</span>{" "}
            <strong title="Horizontal × vertikal">
              {display.format(degrees(horizontalFov(camera)))}° ×{" "}
              {display.format(degrees(verticalFov(camera)))}°
            </strong>
          </p>
        </div>
        <details className={styles.precise}>
          <summary>Atur sudut</summary>
          <label>
            Pan{" "}
            <PtzSlider
              label="Pan"
              value={pan}
              low={panMin}
              high={panMax}
              unit="°"
              onValue={steerPan}
            />
          </label>
          <label>
            Tilt{" "}
            <PtzSlider
              label="Tilt"
              value={tilt}
              low={tiltMin}
              high={tiltMax}
              unit="°"
              onValue={steerTilt}
            />
          </label>
        </details>
      </div>
    </section>
  );
}
