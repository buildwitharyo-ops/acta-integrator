"use client";

import { useEffect, useRef, useState } from "react";
import { type Scene } from "@/lib/learn/studio-simulation";
import { drawHybrid, viewName, type Trace } from "./drawHybrid";
import { drawRoom } from "./drawRoom";
import styles from "./studio.module.css";

export function RoomScene({ scene, adjustable = true, trace = "off" }: { scene: Scene; adjustable?: boolean; trace?: Trace }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [opposite, setOpposite] = useState(false);
  const [drawn, setDrawn] = useState(false);

  const view = scene.kind === "hybrid" ? viewName(scene, opposite) : null;
  const [assets, setAssets] = useState<{ view: typeof view; room: HTMLImageElement; camera: HTMLImageElement }>();

  useEffect(() => {
    if (!view) return;
    let active = true;
    const room = new Image();
    const camera = new Image();
    room.src = `/images/learn/hybrid/${view}.webp`;
    camera.src = "/images/learn/hybrid/camera.webp";
    Promise.all([room.decode(), camera.decode()]).then(() => {
      if (active) setAssets({ view, room, camera });
    }).catch(() => {
      // The geometric renderer above the fold also works on a failed asset request.
    });
    return () => { active = false; };
  }, [view]);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const draw = () => {
      const ready = scene.kind === "hybrid" && view && assets?.view === view;
      setDrawn(ready
        ? drawHybrid(element, scene, view, assets.room, assets.camera, trace)
        : drawRoom(element, scene, opposite));
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(element);
    return () => observer.disconnect();
  }, [scene, opposite, assets, view, trace]);

  const label = scene.kind === "hybrid"
    ? "Jalur video di ruang rapat dan di sisi peserta online"
    : "Distribusi materi ke tiga ruang dengan partisi";

  return (
    <figure className={styles.scene}>
      <div className={styles.sceneHeader}>
        <figcaption>Model 3D · {scene.kind === "hybrid" ? "Rapat hybrid" : "Ruang berpartisi"}</figcaption>
        {adjustable && drawn && (
          <button type="button" aria-pressed={opposite} onClick={() => setOpposite(value => !value)}>
            Sudut lain
          </button>
        )}
      </div>
      {!drawn && <div className={styles.fallback}>{label}</div>}
      <canvas ref={canvas} aria-hidden="true" className={styles.canvas}
        style={view ? { aspectRatio: "3 / 2" } : undefined}
        data-view={view && assets?.view === view ? view : "geometry"} data-drawn={drawn} />
    </figure>
  );
}
