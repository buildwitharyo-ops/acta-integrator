"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { equipmentCounts, inquiryDraft, inquiryHref } from "@/lib/plan/inquiry";
import {
  cameraPtz,
  degrees,
  LABELS,
  parametersFor,
  productProfile,
  SURFACES,
  type RoomDocument,
} from "@/lib/plan/model";
import type { Finding } from "@/lib/plan/analysis";
import { trackEvent, trackWhatsApp } from "@/lib/analytics";
import { ProfileSources } from "./ProfileSources";
import { SummaryVisual, useSummaryCapture } from "./SummaryVisual";

type ReportProps = {
  room: RoomDocument;
  findings: Finding[];
  warnings: string[];
};
const fmt = (n: number) =>
  n.toLocaleString("id-ID", { maximumFractionDigits: 2 });

function Report({
  room: doc,
  findings,
  warnings,
  image,
}: ReportProps & { image: string | null }) {
  const { room, entities } = doc;
  const seats = entities.filter((e) => e.kind === "chair").length;
  const surface = (key: keyof typeof SURFACES) =>
    SURFACES[key].find((v) => v.value === room.surfaces[key])?.label;
  return (
    <>
      <SummaryVisual room={doc} src={image} />
      <p>
        Konfigurasi awal untuk diskusi desain. Ukuran, kondisi lapangan dan
        pilihan perangkat perlu diverifikasi.
      </p>
      <h3>Konfigurasi ruang</h3>
      {(room.name || room.location) && (
        <p>{[room.name, room.location].filter(Boolean).join(" · ")}</p>
      )}
      <p>
        {[room.width, room.depth, room.height].map(fmt).join(" × ")} m · {seats}{" "}
        peserta · tinggi mata {fmt(room.eyeHeight)} m
      </p>
      <p>
        Lantai {surface("floor")}, dinding {surface("wall")}, plafon{" "}
        {surface("ceiling")}. Luas kaca {fmt(room.surfaces.windowArea)} m².
        {" "}Perkiraan dengung memperhitungkan {room.surfaces.occupied ? (room.surfaces.occupants ?? seats) : 0} orang.
      </p>
      <h3>Perangkat &amp; furnitur</h3>
      <dl className="ap-list">
        {equipmentCounts(doc).map((item) => (
          <div key={item.profileId ?? item.kind}>
            <dt>{item.label}</dt>
            <dd>{item.count}</dd>
          </div>
        ))}
      </dl>
      {warnings.length > 0 && (
        <>
          <h3>Perlu diperiksa</h3>
          <ul className="ap-warnings">
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </>
      )}
      <h3>Analisis &amp; asumsi</h3>
      {findings.map((f, i) => (
        <section key={i} className="ap-report">
          <h4>
            {f.title}
            {f.entityId && <small> · {f.entityId}</small>}
          </h4>
          <p>
            {f.status === "evaluated"
              ? "Estimasi awal"
              : "Belum dapat dievaluasi"}{" "}
            · {f.method}
          </p>
          <dl className="ap-list">
            {f.metrics.map((m, j) => (
              <div key={j}>
                <dt>{m.label}</dt>
                <dd>{m.value}</dd>
              </div>
            ))}
          </dl>
          {f.assumptions && <p>{f.assumptions}</p>}
        </section>
      ))}
      <h3>Posisi &amp; parameter objek</h3>
      <p>
        Koordinat X, Y, Z dalam meter dari tengah dinding depan di lantai. Sudut
        dalam derajat.
      </p>
      {entities.map((e) => {
        const profile = productProfile(e);
        const head = e.kind === "camera" ? cameraPtz(e) : undefined;
        return (
          <section key={e.id} className="ap-object-report">
            <h4>
              {profile?.name ?? LABELS[e.kind]} · {e.id}
            </h4>
            <p>
              XYZ ({[e.x, e.y, e.z].map(fmt).join(" / ")}) m · rotasi{" "}
              {fmt(degrees(e.yaw))}° · elevasi {fmt(degrees(e.pitch))}°
            </p>
            <p>
              {parametersFor(e)
                .map((f) => {
                  const v = e.params[f.key];
                  const val =
                    f.options?.find((o) => o.value === v)?.label ??
                    (typeof v === "number"
                      ? fmt(f.unit === "°" ? degrees(v) : v)
                      : v || "Belum dipilih");
                  return f.label + " " + val + (f.unit ? " " + f.unit : "");
                })
                .join(" · ")}
            </p>
            {e.inverted && <p>Pemasangan kamera terbalik 180°. Gambar dikoreksi agar tegak.</p>}
            {head && (
              <p>PTZ · Pan {fmt(degrees(head.pan))}° · Tilt {fmt(degrees(head.tilt))}° · Zoom {fmt(head.zoom)}×</p>
            )}
            {profile && <ProfileSources profile={profile} />}
          </section>
        );
      })}
    </>
  );
}

export function Summary({
  room,
  findings,
  warnings,
  onClose,
}: ReportProps & { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const launched = useRef(false);
  const printable = useRef<HTMLDivElement>(null);
  const snapshot = useSummaryCapture(room);
  const [printRequested, setPrintRequested] = useState(false);
  useEffect(() => {
    if (!printRequested || !snapshot.ready) return;
    let cancelled = false;
    async function printReport() {
      const image = printable.current?.querySelector("img");
      if (image) await image.decode().catch(() => undefined);
      if (!cancelled) {
        setPrintRequested(false);
        window.print();
      }
    }
    void printReport();
    return () => {
      cancelled = true;
    };
  }, [printRequested, snapshot.ready]);
  const [review, setReview] = useState(false);
  const [handoff, setHandoff] = useState<"ready" | "attempted" | "blocked">(
    "ready",
  );
  const message = inquiryDraft(room, warnings);
  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  useEffect(() => {
    if (dialog.current) dialog.current.scrollTop = 0;
    heading.current?.focus();
  }, [review]);
  function openDraft() {
    if (launched.current) return;
    launched.current = true;
    try {
      const tab = window.open("about:blank", "_blank");
      if (!tab) throw new Error("blocked");
      tab.opener = null;
      tab.location.replace(inquiryHref(message));
      setHandoff("attempted");
      trackWhatsApp("plan");
      trackEvent("plan_inquiry_started");
    } catch {
      setHandoff("blocked");
    }
  }
  return (
    <>
      {snapshot.capture}
      <dialog
        className="ap-summary"
        ref={dialog}
        aria-labelledby="ap-summary-title"
        onCancel={onClose}
      >
        <header>
          <div>
            <p className="mono-label text-accent-text">ACTA Plan</p>
            <h2 id="ap-summary-title" tabIndex={-1} ref={heading}>
              {review ? "Review your inquiry" : "Room summary"}
            </h2>
          </div>
          <button type="button" className="ap-btn" onClick={onClose}>
            Tutup
          </button>
        </header>
        {review ? (
          <div className="ap-review">
            <p>
              Periksa draf permintaan desain Anda. Anda dapat mengedit dan
              mengirimkannya sendiri di WhatsApp.
            </p>
            <pre>{message}</pre>
            <p>
              Berkas ruang dapat diekspor dari editor dan dilampirkan sendiri.
            </p>
            {handoff !== "ready" && (
              <p role="status" className="ap-notice">
                {handoff === "blocked"
                  ? "Browser memblokir jendela baru. Izinkan pop-up lalu coba lagi."
                  : "Permintaan membuka draf telah dilakukan. Periksa tab WhatsApp untuk melanjutkan."}{" "}
                Anda juga dapat menggunakan{" "}
                <a href="/contact" target="_blank" rel="noopener noreferrer">
                  formulir kontak ACTA
                </a>
                .
              </p>
            )}
            <div className="ap-actions">
              <button className="ap-btn" onClick={() => setReview(false)}>
                Kembali
              </button>
              {handoff === "ready" ? (
                <a
                  className="ap-btn ap-primary"
                  href={inquiryHref(message)}
                  data-inquiry-wa=""
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.preventDefault();
                    openDraft();
                  }}
                >
                  Buka draf di WhatsApp ↗
                </a>
              ) : (
                <button
                  className="ap-btn"
                  onClick={() => {
                    launched.current = false;
                    setHandoff("ready");
                  }}
                >
                  Siapkan ulang draf
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="ap-actions ap-summary-actions">
              <button
                className="ap-btn ap-primary"
                onClick={() => setReview(true)}
              >
                Request System Design →
              </button>
              <button
                className="ap-btn"
                disabled={printRequested}
                onClick={() => setPrintRequested(true)}
              >
                {printRequested ? "Menyiapkan cetak…" : "Cetak / PDF"}
              </button>
            </div>
            <Report
              room={room}
              findings={findings}
              warnings={warnings}
              image={snapshot.src}
            />
          </>
        )}
      </dialog>
      {createPortal(
        <div className="ap-print" ref={printable}>
          <h1>ACTA Plan · Room summary</h1>
          <Report
            room={room}
            findings={findings}
            warnings={warnings}
            image={snapshot.src}
          />
        </div>,
        document.body,
      )}
    </>
  );
}
