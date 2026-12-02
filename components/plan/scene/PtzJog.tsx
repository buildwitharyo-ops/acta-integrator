import { useEffect, useRef, type ReactNode } from "react";
import type { PtzPhase } from "./PtzControls";

interface JogProps {
  className?: string;
  label: string;
  icon: ReactNode;
  value: number;
  stop: number;
  step: number;
  speed?: number;
  onValue: (value: number, phase: PtzPhase) => void;
}

/** A tap sets a new target. Holding a direction previews motion and records one edit on release. */
export function PtzJog({
  className,
  label,
  icon,
  value,
  stop,
  step,
  speed,
  onValue,
}: JogProps) {
  const held = useRef<{ timer: number; latest: number; moved: boolean } | null>(
    null,
  );
  const suppressClick = useRef(false);
  const handler = useRef(onValue);
  handler.current = onValue;
  const clamp = (position: number) =>
    step < 0 ? Math.max(stop, position) : Math.min(stop, position);
  const atStop = Math.abs(value - stop) < 1e-6;
  function end(cancel: boolean) {
    const active = held.current;
    if (!active) return;
    window.clearInterval(active.timer);
    held.current = null;
    suppressClick.current = active.moved || cancel;
    if (active.moved)
      handler.current(active.latest, cancel ? "cancel" : "commit");
  }
  useEffect(() => {
    const stopOnBlur = () => end(true);
    window.addEventListener("blur", stopOnBlur);
    return () => {
      window.removeEventListener("blur", stopOnBlur);
      end(true);
    };
  }, []);
  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      title={speed ? `${label} · tahan untuk bergerak` : label}
      disabled={atStop && !held.current}
      aria-disabled={atStop}
      onPointerDown={(event) => {
        suppressClick.current = false;
        if (
          !speed ||
          atStop ||
          !event.isPrimary ||
          event.button !== 0 ||
          held.current
        )
          return;
        event.currentTarget.setPointerCapture(event.pointerId);
        const start = performance.now() + 250;
        const active = { timer: 0, latest: value, moved: false };
        held.current = active;
        active.timer = window.setInterval(() => {
          const elapsed = (performance.now() - start) / 1000;
          if (elapsed <= 0) return;
          const next = clamp(
            Math.round((value + Math.sign(step) * speed * elapsed) * 10) / 10,
          );
          if (next === active.latest) return;
          active.latest = next;
          active.moved = true;
          handler.current(next, "preview");
          if (next === stop) window.clearInterval(active.timer);
        }, 40);
      }}
      onPointerUp={() => end(false)}
      onPointerCancel={() => end(true)}
      onLostPointerCapture={() => end(true)}
      onClick={(event) => {
        if (!atStop && (event.detail === 0 || !suppressClick.current))
          onValue(clamp(Math.round((value + step) * 10) / 10), "commit");
        suppressClick.current = false;
      }}
    >
      {icon}
    </button>
  );
}
