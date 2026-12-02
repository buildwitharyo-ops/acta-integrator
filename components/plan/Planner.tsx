"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { useSearchParams } from "next/navigation";
import { Undo2, Redo2, Ruler } from "lucide-react";
import { AnalysisPanel } from "./AnalysisPanel";
import { EquipmentPanel } from "./EquipmentPanel";
import { DocumentTools } from "./DocumentTools";
import { RoomSurfaces } from "./RoomSurfaces";
import { analyzeRoom } from "@/lib/plan/analysis";
import {
  conflicts,
  createPreset,
  moveEntity,
  resizeRoom,
  setParticipants,
  setCameraPtz,
  type CameraPtz,
  type RoomDocument,
} from "@/lib/plan/model";
import { RoomNameField } from "./RoomNameField";
import { NumberField } from "./NumberField";
import RoomViewport from "./scene/RoomViewport";
import { useRoomFullscreen } from "./scene/useRoomFullscreen";
import { Summary } from "./Summary";
import { useRoom } from "./useRoom";

const tabs = ["Room", "Equipment", "Analysis"] as const;
type Tab = (typeof tabs)[number];
export default function Planner() {
  const {
    history,
    dispatch,
    edit,
    saved,
    ready,
    error,
    setError,
    recovery,
    resumeSaving,
  } = useRoom();
  const doc = history.present;
  const [ptzPreview, setPtzPreview] = useState<{
    base: RoomDocument;
    id: string;
    change: Partial<CameraPtz>;
  } | null>(null);
  const liveDoc = useMemo(() => {
    if (!ptzPreview || ptzPreview.base !== doc) return doc;
    return setCameraPtz(doc, ptzPreview.id, ptzPreview.change);
  }, [doc, ptzPreview]);
  const changeCameraPtz = useCallback((id: string, change: Partial<CameraPtz>, phase: "preview" | "commit" | "cancel") => {
    if (phase === "preview") {
      setPtzPreview({ base: doc, id, change });
      return;
    }
    setPtzPreview((previous) => previous?.id === id ? null : previous);
    if (phase === "commit") {
      try {
        edit(setCameraPtz(doc, id, change));
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Posisi PTZ tidak valid.");
      }
    }
  }, [doc, edit, setError]);
  const widthInput = useRef<HTMLInputElement>(null);
  const opened = useRef(false);
  const edited = useRef(false);
  useEffect(() => {
    if (ready && !opened.current) {
      opened.current = true;
      trackEvent("plan_open");
    }
    if (history.past.length && !edited.current) {
      edited.current = true;
      trackEvent("plan_first_edit");
    }
  }, [ready, history.past.length]);
  const [tab, setTab] = useState<Tab>("Room");
  const panelBody = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (panelBody.current) panelBody.current.scrollTop = 0;
  }, [tab]);
  const [expanded, setExpanded] = useState(true);
  const screen = useRoomFullscreen();
  const [inspect, setInspect] = useState(true);
  const [focus, setFocus] = useState("display");
  const query = useSearchParams();
  const legacy = query.get("legacy") === "1";
  const [selected, setSelected] = useState<string | null>(null);
  const [summary, setSummary] = useState(false);
  const findings = useMemo(() => analyzeRoom(liveDoc), [liveDoc]);
  const problems = useMemo(() => conflicts(doc), [doc]);
  const warnings = [
    ...new Set([...problems, ...findings.flatMap((f) => f.warnings)]),
  ];
  const seats = doc.entities.filter((e) => e.kind === "chair").length;
  const entity =
    liveDoc.entities.find((e) => e.id === selected) ??
    doc.entities.find((e) => e.kind === "display") ??
    doc.entities[0];
  useEffect(() => {
    const next = query.get("focus");
    if (next && ["display", "acoustics", "projection"].includes(next)) {
      setTab("Analysis");
      setExpanded(true);
      setFocus(next);
    }
  }, [query]);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        summary ||
        !(e.ctrlKey || e.metaKey) ||
        e.altKey ||
        e.key.toLowerCase() !== "z"
      )
        return;
      if (
        e.target instanceof Element &&
        e.target.closest("input,select,textarea,[contenteditable]")
      )
        return;
      e.preventDefault();
      dispatch({ type: e.shiftKey ? "redo" : "undo" });
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [dispatch, summary]);
  function select(id: string) {
    setSelected(id);
    setTab("Equipment");
    setExpanded(true);
  }
  function change(work: () => typeof doc) {
    try {
      edit(work());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Perubahan tidak valid.");
    }
  }
  if (!ready)
    return (
      <p role="status" className="ap-loading">
        Membuka ruang…
      </p>
    );
  return (
    <section aria-label="Room planner" className="ap-studio">
      <div className="ap-topbar">
        <div className="ap-doc-actions">
          <DocumentTools
            doc={doc}
            onImport={(room) => {
              edit(room);
              setSelected(null);
            }}
            onReset={() => {
              edit(createPreset(8));
              setSelected(null);
            }}
            onError={setError}
          />
          <div className="ap-history">
            <button
              className="ap-btn"
              aria-label="Undo"
              title="Undo"
              disabled={!history.past.length}
              onClick={() => dispatch({ type: "undo" })}
            >
              <Undo2 size={17} />
            </button>
            <button
              className="ap-btn"
              aria-label="Redo"
              title="Redo"
              disabled={!history.future.length}
              onClick={() => dispatch({ type: "redo" })}
            >
              <Redo2 size={17} />
            </button>
          </div>
          <span className="ap-saved" role="status">
            {saved}
          </span>
        </div>
        <button className="ap-btn ap-primary" onClick={() => {trackEvent("plan_summary_open"); setSummary(true);}}>
          Room summary <span aria-hidden>↗</span>
        </button>
      </div>
      {recovery && (
        <div className="ap-notice">
          Salinan lama tidak dapat dibuka dan masih disimpan. Ekspor ruang baru
          atau{" "}
          <button className="underline" onClick={resumeSaving}>
            ganti salinan tersimpan
          </button>
          .
        </div>
      )}
      {legacy && (
        <p className="ap-notice">
          Nilai dari tautan kalkulator lama belum diterapkan. Periksa pengaturan
          ruang Anda.
        </p>
      )}
      {error && (
        <p className="ap-notice" role="alert">
          {error}
        </p>
      )}
      <div className="ap-workspace" ref={screen.workspace} data-inspector={inspect}>
        <div className="ap-stage">
          <RoomViewport
            room={liveDoc}
            onCameraPtz={changeCameraPtz}
            fullscreen={screen.expanded}
            fullscreenButton={screen.toggle}
            inspect={inspect}
            onToggleInspector={() => setInspect(!inspect)}
            onToggleFullscreen={() => {
              if (!screen.expanded) setInspect(window.matchMedia("(min-width: 761px)").matches);
              screen.setExpanded(!screen.expanded);
            }}
            selectedId={tab === "Equipment" ? entity?.id ?? null : selected}
            onSelect={select}
            onMove={(id, x, z) => change(() => moveEntity(doc, id, { x, z }))}
          />
          <div className="ap-drawing">
            <button
              type="button"
              className="ap-size-action"
              onClick={() => {
                setTab("Room");
                setExpanded(true);
                requestAnimationFrame(() => {
                  widthInput.current?.focus();
                  widthInput.current?.select();
                });
              }}
            >
              <Ruler size={15} aria-hidden /> Edit ukuran
            </button>
            <span>
              {doc.room.width} × {doc.room.depth} m · {seats} peserta
            </span>
          </div>
        </div>
        <aside className="ap-panel" data-expanded={expanded}>
          <button
            type="button"
            className="ap-sheet-toggle"
            aria-expanded={expanded}
            aria-controls="ap-panel-body"
            onClick={() => setExpanded((x) => !x)}
          >
            <span aria-hidden="true" />
            {expanded ? "Ringkas panel" : "Buka panel"}
          </button>
          <nav className="ap-tabs" aria-label="Panel editor">
            {tabs.map((t) => (
              <button
                key={t}
                aria-pressed={tab === t}
                onClick={() => {
                  setTab(t);
                  setExpanded(true);
                  setInspect(true);
                }}
              >
                {t}
              </button>
            ))}
          </nav>
          <div ref={panelBody} className="ap-panel-body" id="ap-panel-body">
            {tab === "Room" && (
              <>
                <div className="ap-pair">
                  {(["name", "location"] as const).map((key) => (
                    <RoomNameField
                      key={key}
                      label={key === "name" ? "Nama ruangan" : "Lokasi ruangan"}
                      value={doc.room[key]}
                      onChange={(value) => change(() => ({
                        ...doc,
                        room: { ...doc.room, [key]: value.trim() || undefined },
                      }))}
                    />
                  ))}
                </div>
                <h2>Ukuran ruang</h2>
                <div className="ap-fields">
                  {(["width", "depth", "height"] as const).map((key, i) => (
                    <NumberField
                      key={key}
                      inputRef={key === "width" ? widthInput : undefined}
                      label={["Lebar", "Panjang", "Tinggi"][i]!}
                      unit="m"
                      min={2}
                      max={key === "height" ? 6 : 20}
                      value={doc.room[key]}
                      onChange={(v) =>
                        change(() => resizeRoom(doc, { [key]: v }))
                      }
                    />
                  ))}
                </div>
                <div className="ap-presets">
                  {([4, 8, 12] as const).map((n) => (
                    <button
                      key={n}
                      onClick={() => {
                        if (
                          window.confirm(
                            "Ganti ruang saat ini dengan preset ini?",
                          )
                        ) {
                          change(() => createPreset(n));
                          setSelected(null);
                        }
                      }}
                    >
                      <strong>
                        {n === 4 ? "Huddle" : n === 8 ? "Meeting" : "Boardroom"}
                      </strong>
                      <span>{n} peserta</span>
                    </button>
                  ))}
                </div>
                <div className="ap-pair">
                  <NumberField
                    label="Peserta"
                    integer
                    min={1}
                    max={32}
                    step={1}
                    value={seats}
                    onChange={(v) => change(() => setParticipants(doc, v))}
                  />
                  <NumberField
                    label="Tinggi mata"
                    unit="m"
                    min={0.8}
                    max={1.8}
                    value={doc.room.eyeHeight}
                    onChange={(v) =>
                      change(() => ({
                        ...doc,
                        room: { ...doc.room, eyeHeight: v },
                      }))
                    }
                  />
                </div>
                <RoomSurfaces doc={doc} change={change} />
              </>
            )}
            {tab === "Equipment" && (
              <EquipmentPanel
                doc={doc}
                entity={entity}
                select={select}
                change={change}
              />
            )}
            {tab === "Analysis" && (
              <AnalysisPanel
                doc={liveDoc}
                findings={findings}
                focus={focus}
                setFocus={setFocus}
                select={select}
                change={change}
              />
            )}
            {problems.length > 0 && (
              <div className="ap-notice" role="status">
                <strong>Konflik penempatan</strong>
                <details>
                  <summary>Lihat {problems.length} catatan</summary>
                  <ul>
                    {problems.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </details>
              </div>
            )}
          </div>
        </aside>
      </div>
      {summary && (
        <Summary
          room={doc}
          findings={findings}
          warnings={warnings}
          onClose={() => setSummary(false)}
        />
      )}
    </section>
  );
}
