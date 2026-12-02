import { useRef, useState } from "react";
import { LockKeyhole, Plus, Trash2 } from "lucide-react";
import styles from "./sidebar.module.css";
import {
  addEntity,
  degrees,
  dimensions,
  KINDS,
  LABELS,
  moveEntity,
  parametersFor,
  productProfile,
  productProfiles,
  setEntityProfile,
  setCameraInverted,
  radians,
  removeEntity,
  updateParameter,
  type Entity,
  type EntityKind,
  type RoomDocument,
} from "@/lib/plan/model";
import { ProfileSources } from "./ProfileSources";
import { NumberField } from "./NumberField";

export type ChangeRoom = (command: () => RoomDocument) => void;
function ModelPicker({
  label, kind, value, onChange,
}: {
  label: string;
  kind: EntityKind;
  value: string;
  onChange: (profileId: string) => void;
}) {
  const choices = productProfiles(kind);
  if (!choices.length) return null;
  return (
    <label className="ap-field">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value={`generic-${kind}`}>Profil generik</option>
        {choices.map((profile) => (
          <option key={profile.id} value={profile.id}>{profile.name}</option>
        ))}
      </select>
    </label>
  );
}

export function EquipmentPanel({
  doc,
  entity,
  select,
  change,
}: {
  doc: RoomDocument;
  entity?: Entity;
  select: (id: string) => void;
  change: ChangeRoom;
}) {
  const [kind, setKind] = useState<EntityKind>("camera");
  const [newProfile, setNewProfile] = useState("generic-camera");
  const addMenu = useRef<HTMLDetailsElement>(null);
  const selection = useRef<HTMLSelectElement>(null);
  const add = () =>
    change(() => {
      const next = addEntity(doc, kind, newProfile);
      const added = next.entities.find(
        (e) => !doc.entities.some((old) => old.id === e.id),
      );
      if (added) {
        select(added.id);
        if (addMenu.current) addMenu.current.open = false;
        selection.current?.focus();
      }
      return next;
    });
  const wall = entity && ["display", "screen"].includes(entity.kind);
  const tilt = entity?.kind === "camera" || entity?.kind === "projector";
  const fixedY =
    entity &&
    ["table", "chair", "speaker", "ceilingMic", "tableMic"].includes(
      entity.kind,
    );
  const size = entity ? dimensions(entity) : null;
  const parameters = entity ? parametersFor(entity) : [];
  const profile = entity && productProfile(entity);
  return (
    <div className={styles.panel}>
      <h2 className="sr-only">Equipment</h2>
      <label className="ap-field">
        Objek terpilih
        <select
          ref={selection}
          value={entity?.id ?? ""}
          onChange={(e) => select(e.target.value)}
        >
          {doc.entities.map((e) => (
            <option key={e.id} value={e.id}>
              {productProfile(e)?.name ?? LABELS[e.kind]} · {e.id}
            </option>
          ))}
        </select>
      </label>
      <details ref={addMenu} className={styles.disclosure}>
        <summary><Plus aria-hidden size={15} /> Tambah objek</summary>
        <div className={`ap-add ${styles.add}`}>
          <label className="ap-field">
            Jenis objek
            <select
              value={kind}
              onChange={(e) => {
                const next = e.target.value as EntityKind;
                setKind(next);
                setNewProfile(`generic-${next}`);
              }}
            >
              {KINDS.map((k) => (
                <option key={k} value={k}>{LABELS[k]}</option>
              ))}
            </select>
          </label>
          <ModelPicker label="Model baru" kind={kind} value={newProfile} onChange={setNewProfile} />
          <button type="button" className="ap-btn" onClick={add}>Tambah</button>
        </div>
      </details>
      {entity && size && (
        <div key={entity.id}>
          <ModelPicker
            label="Model perangkat"
            kind={entity.kind}
            value={entity.profileId}
            onChange={(id) => change(() => setEntityProfile(doc, entity.id, id))}
          />
          <h3 className={styles.subheading}>Posisi</h3>
          <div className="ap-fields">
            {(["x", "y", "z"] as const).map((axis) => (
              <NumberField
                key={axis}
                label={axis.toUpperCase()}
                unit="m"
                readOnly={
                  (axis === "z" && !!wall) || (axis === "y" && !!fixedY)
                }
                min={axis === "x" ? -10 : 0}
                max={axis === "x" ? 10 : axis === "y" ? 6 : 20}
                value={entity[axis]}
                onChange={(v) =>
                  change(() => moveEntity(doc, entity.id, { [axis]: v }))
                }
              />
            ))}
          </div>
          <div className="ap-pair">
            {!["display", "screen"].includes(entity.kind) && (
              <NumberField
                label="Rotasi"
                unit="°"
                min={-180}
                max={180}
                step={0.1}
                value={degrees(entity.yaw)}
                onChange={(v) =>
                  change(() => moveEntity(doc, entity.id, { yaw: radians(v) }))
                }
              />
            )}
            {tilt && (
              <NumberField
                label="Elevasi"
                unit="°"
                min={-90}
                max={90}
                step={0.1}
                value={degrees(entity.pitch)}
                onChange={(v) =>
                  change(() =>
                    moveEntity(doc, entity.id, { pitch: radians(v) }),
                  )
                }
              />
            )}
          </div>
          {entity.kind === "camera" && (
            <label className="ap-field">
              Pemasangan kamera
              <select
                value={entity.inverted ? "inverted" : "upright"}
                onChange={(event) => {
                  const inverted = event.target.value === "inverted";
                  change(() => setCameraInverted(doc, entity.id, inverted));
                }}
              >
                <option value="upright">Tegak</option>
                <option value="inverted">Terbalik 180°</option>
              </select>
            </label>
          )}
          <details className={styles.disclosure}>
            <summary>Ukuran &amp; parameter</summary>
            <p className={styles.profile}>
              {size.width.toFixed(2)} × {size.depth.toFixed(2)} × {size.height.toFixed(2)} m
              {" · "}{wall ? "Dinding depan" : fixedY ? "Tinggi mengikuti dudukan" : "Pusat perangkat"}
            </p>
            <div className={styles.parameterGrid}>
              {parameters.map((f) => {
                const value = entity.params[f.key];
                const options =
                  f.key === "targetScreenId"
                    ? [
                        { value: "", label: "Pilih layar" },
                        ...doc.entities
                          .filter((e) => e.kind === "screen")
                          .map((e) => ({
                            value: e.id,
                            label: LABELS[e.kind] + " · " + e.id,
                          })),
                      ]
                    : f.options;
                if (
                  (f.key === "resolution" && entity.params.model !== "adm") ||
                  (f.key === "elementHeight" && entity.params.model !== "bdm")
                )
                  return null;
                if (profile && Object.hasOwn(profile.fixed, f.key)) {
                  const text = options?.find((option) => option.value === value)?.label ??
                    (typeof value === "number"
                      ? (f.unit === "°" ? degrees(value) : value).toLocaleString("id-ID", { maximumFractionDigits: 3 })
                      : String(value ?? ""));
                  return (
                    <dl className={styles.spec} key={f.key}>
                      <dt>{f.label} <LockKeyhole size={11} aria-hidden /></dt>
                      <dd>{text}{f.unit ? ` ${f.unit}` : ""}</dd>
                    </dl>
                  );
                }
                if (options)
                  return (
                    <label key={f.key} className="ap-field">
                      {f.label}
                      <select
                        value={String(value ?? "")}
                        onChange={(e) => {
                          const choice = options.find(
                            (o) => String(o.value) === e.target.value,
                          );
                          if (choice)
                            change(() =>
                              updateParameter(doc, entity.id, f.key, choice.value),
                            );
                        }}
                      >
                        {options.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  );
                return (
                  <NumberField
                    key={f.key}
                    label={f.label}
                    value={f.unit === "°" ? degrees(Number(value)) : Number(value)}
                    min={f.min!}
                    max={f.max!}
                    step={f.step}
                    unit={f.unit}
                    onChange={(v) =>
                      change(() =>
                        updateParameter(
                          doc,
                          entity.id,
                          f.key,
                          f.unit === "°" ? radians(v) : v,
                        ),
                      )
                    }
                  />
                );
              })}
              {entity.kind === "screen" && (
                <NumberField
                  label="Diagonal gambar"
                  unit="in"
                  min={1}
                  max={750}
                  step={0.01}
                  value={Math.hypot(size.width, size.height) / 0.0254}
                  onChange={(v) =>
                    change(() =>
                      updateParameter(
                        doc,
                        entity.id,
                        "width",
                        (v * 0.0254 * size.width) /
                          Math.hypot(size.width, size.height),
                      ),
                    )
                  }
                />
              )}
            </div>
            {profile ? <ProfileSources profile={profile} /> : parameters.length > 0 && (
              <p className={styles.profile}>Parameter profil generik.</p>
            )}
          </details>
          <button
            type="button"
            className={styles.remove}
            onClick={() => change(() => removeEntity(doc, entity.id))}
          >
            <Trash2 size={14} aria-hidden /> Hapus objek
          </button>
        </div>
      )}
    </div>
  );
}
