"use client";

import { useId, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import {
  degrees,
  dimensions,
  LABELS,
  moveEntity,
  type Entity,
  type RoomDocument,
} from "@/lib/plan/model";
import { visibleInk } from "./viewColors";
import { FloorSymbol } from "./FloorSymbol";
import { type ViewportProps } from "./types";
import styles from "./scene.module.css";
import { overlaySegments, type Layer } from "./overlays";

type Drag = {
  id: string;
  pointer: number;
  dx: number;
  dz: number;
  startX: number;
  startY: number;
  moved: boolean;
};

export default function FloorPlan({
  room,
  selectedId,
  onSelect,
  onMove,
  layers,
  dark,
}: ViewportProps & { layers: Layer[]; dark: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<Drag | null>(null);
  const [preview, setPreview] = useState<RoomDocument | null>(null);
  const pattern = useId();
  const { width, depth } = room.room;
  const margin = Math.max(1, Math.max(width, depth) * 0.14);
  const textSize = Math.max(width, depth) * 0.028;
  const frame = Math.max(0.03, Math.max(width, depth) * 0.008);
  function localPoint(event: ReactPointerEvent<SVGElement>) {
    const matrix = svg.current?.getScreenCTM();
    if (!matrix) return null;
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(
      matrix.inverse(),
    );
  }
  function start(event: ReactPointerEvent<SVGGElement>, entity: Entity) {
    if (event.button !== 0 || drag.current) return;
    const point = localPoint(event);
    if (!point) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      id: entity.id,
      pointer: event.pointerId,
      dx: entity.x - point.x,
      dz: entity.z - point.y,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
    onSelect(entity.id);
  }
  function position(event: ReactPointerEvent<SVGElement>) {
    const active = drag.current,
      point = localPoint(event);
    if (!active || active.pointer !== event.pointerId || !point) return null;
    if (
      !active.moved &&
      Math.hypot(event.clientX - active.startX, event.clientY - active.startY) <
        3
    )
      return null;
    active.moved = true;
    return moveEntity(room, active.id, {
      x: point.x + active.dx,
      z: point.y + active.dz,
    });
  }
  function finish(event: ReactPointerEvent<SVGSVGElement>, cancelled = false) {
    if (event.pointerId !== drag.current?.pointer) return;
    const updated = cancelled
      ? null
      : position(event)?.entities.find((e) => e.id === drag.current?.id);
    drag.current = null;
    setPreview(null);
    if (updated) onMove(updated.id, updated.x, updated.z);
  }
  const shown = preview ?? room;
  const segments = useMemo(
    () => overlaySegments(shown, layers),
    [shown, layers],
  );
  const sorted = [...shown.entities].sort((a, b) => a.y - b.y);
  return (
    <svg
      ref={svg}
      className={styles.floorPlan}
      data-testid="plan-floor"
      role="group"
      aria-label="Floor plan. Pilih objek atau geser untuk mengatur posisinya."
      viewBox={`${-width / 2 - margin} ${-margin} ${width + 2 * margin} ${depth + 2 * margin}`}
      onPointerMove={(event) => {
        if (drag.current) setPreview(position(event));
      }}
      onPointerUp={(event) => finish(event)}
      onPointerCancel={(event) => finish(event, true)}
      onLostPointerCapture={(event) => finish(event, true)}
    >
      <defs>
        <pattern
          id={pattern}
          patternUnits="userSpaceOnUse"
          width="1"
          height="1"
        >
          <path
            d="M 1 0 H 0 V 1"
            fill="none"
            stroke={dark ? "#657570" : "#aaa99d"}
            strokeWidth=".015"
          />
        </pattern>
      </defs>
      <rect
        x={-width / 2}
        y={0}
        width={width}
        height={depth}
        fill={dark ? "#34413e" : "#ecebe2"}
      />
      <rect
        x={-width / 2}
        y={0}
        width={width}
        height={depth}
        fill={`url(#${pattern})`}
        stroke={dark ? "#a8b8a8" : "#58635e"}
        strokeWidth={frame}
      />
      <g
        fontSize={textSize}
        fill={dark ? "#d0dacf" : "#495650"}
        textAnchor="middle"
        fontFamily="ui-monospace, monospace"
        pointerEvents="none"
      >
        <text y={-margin * 0.35}>FRONT</text>
        <text y={depth + margin * 0.65}>{width} m</text>
        <text
          transform={`translate(${-width / 2 - margin * 0.43} ${depth / 2}) rotate(-90)`}
        >
          {depth} m
        </text>
      </g>
      <g pointerEvents="none" opacity=".85">
        {segments.map(({ a, b, color }, i) => (
          <line
            key={i}
            x1={a.x}
            y1={a.z}
            x2={b.x}
            y2={b.z}
            stroke={visibleInk(color, dark)}
            strokeWidth=".032"
          />
        ))}
      </g>
      {sorted.map((e, index) => {
        const { width: w, depth: d } = dimensions(e);
        const selected = e.id === selectedId;
        return (
          <g
            key={e.id}
            data-entity-id={e.id}
            className={styles.symbol}
            transform={`translate(${e.x} ${e.z}) rotate(${-degrees(e.yaw)})`}
            role="button"
            tabIndex={0}
            aria-label={`Pilih ${LABELS[e.kind]} ${index + 1}`}
            aria-pressed={selected}
            onPointerDown={(event) => start(event, e)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onSelect(e.id);
              }
            }}
            strokeWidth=".025"
          >
            <title>{LABELS[e.kind]}</title>
            <rect
              x={-Math.max(w, 0.34) / 2}
              y={-Math.max(d, 0.34) / 2}
              width={Math.max(w, 0.34)}
              height={Math.max(d, 0.34)}
              fill="transparent"
            />
            <g className={styles.artwork}>
              <FloorSymbol entity={e} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
