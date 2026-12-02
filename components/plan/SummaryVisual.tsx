"use client";

import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { degrees, dimensions, type RoomDocument } from "@/lib/plan/model";
import { FloorSymbol } from "./scene/FloorSymbol";
import styles from "./summary-visual.module.css";

const Capture = lazy(() => import("./SummaryCapture"));

class CaptureBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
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

export function useSummaryCapture(room: RoomDocument) {
  const [snapshot, setSnapshot] = useState<{
    room: RoomDocument;
    src: string | null;
  }>();
  const active = useRef(room);
  active.current = room;
  const ready = snapshot?.room === room;
  const finish = useCallback(
    (src: string | null) => {
      // Drop results from a late renderer or a room that was replaced during the capture.
      if (active.current !== room) return;
      setSnapshot((previous) =>
        previous?.room === room ? previous : { room, src },
      );
    },
    [room],
  );
  useEffect(() => {
    if (ready) return;
    const timeout = window.setTimeout(() => finish(null), 10000);
    return () => window.clearTimeout(timeout);
  }, [finish, ready]);
  const onCapture = useCallback(
    (src: string | null) => {
      if (!src) {
        finish(null);
        return;
      }
      const image = new Image();
      image.src = src;
      void image.decode().then(
        () => finish(src),
        () => finish(null),
      );
    },
    [finish],
  );
  return {
    ready,
    src: ready ? snapshot.src : null,
    capture: ready ? null : (
      <CaptureBoundary onFailure={() => finish(null)}>
        <Suspense fallback={null}>
          <Capture room={room} onCapture={onCapture} />
        </Suspense>
      </CaptureBoundary>
    ),
  };
}

function FloorOverview({ room: doc }: { room: RoomDocument }) {
  const { width, depth } = doc.room;
  let x1 = -width / 2,
    x2 = width / 2,
    z1 = 0,
    z2 = depth;
  for (const e of doc.entities) {
    const d = dimensions(e),
      r = Math.hypot(d.width, d.depth) / 2;
    x1 = Math.min(x1, e.x - r);
    x2 = Math.max(x2, e.x + r);
    z1 = Math.min(z1, e.z - r);
    z2 = Math.max(z2, e.z + r);
  }
  const pad = Math.max(x2 - x1, z2 - z1) * 0.045;
  return (
    <svg
      viewBox={`${x1 - pad} ${z1 - pad} ${x2 - x1 + 2 * pad} ${z2 - z1 + 2 * pad}`}
      role="img"
      aria-label="Denah konfigurasi ruang saat ini"
    >
      <rect
        x={-width / 2}
        y={0}
        width={width}
        height={depth}
        fill="#e8e6dd"
        stroke="#4e5957"
        strokeWidth={0.035}
      />
      {[...doc.entities]
        .sort((a, b) => a.y - b.y)
        .map((e) => (
          <g
            key={e.id}
            data-object={e.id}
            transform={`translate(${e.x} ${e.z}) rotate(${-degrees(e.yaw)})`}
            strokeWidth={0.025}
          >
            <FloorSymbol entity={e} />
          </g>
        ))}
    </svg>
  );
}

export function SummaryVisual({
  room,
  src,
}: {
  room: RoomDocument;
  src: string | null;
}) {
  const { width, depth, height } = room.room;
  const size =
    [width, depth, height]
      .map((n) => n.toLocaleString("id-ID", { maximumFractionDigits: 2 }))
      .join(" × ") + " m";
  return (
    <figure className={styles.figure} data-summary-view={src ? "3d" : "floor"}>
      {src ? (
        // The exact same decoded local capture is used in the on-screen report and its print copy.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          width="1152"
          height="648"
          alt={`Tampilan 3D konfigurasi ruang rapat, ${size}`}
        />
      ) : (
        <FloorOverview room={room} />
      )}
      <figcaption>
        <span>{src ? "Perspektif ruang" : "Denah ruang"}</span>
        <span>{size}</span>
      </figcaption>
    </figure>
  );
}
