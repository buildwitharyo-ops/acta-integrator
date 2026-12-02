"use client";

import { type Ref, useEffect, useId, useState } from "react";

/** A completed field edit is a single room command, including keyboard edits. */
export function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step = 0.01,
  unit,
  readOnly = false,
  integer = false,
  inputRef,
}: {
  inputRef?: Ref<HTMLInputElement>;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  readOnly?: boolean;
  integer?: boolean;
}) {
  const id = useId();
  const display = String(Number(value.toFixed(4)));
  const [draft, setDraft] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  useEffect(() => {
    setDraft(null);
    setInvalid(false);
  }, [display]);
  function commit() {
    if (draft === null || readOnly) return;
    const number = Number(draft);
    if (
      !draft.trim() ||
      !Number.isFinite(number) ||
      number < min ||
      number > max ||
      (integer && !Number.isInteger(number))
    ) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    setDraft(null);
    if (draft !== display) onChange(number);
  }
  return (
    <div className="ap-field">
      <label htmlFor={id}>
        {label}
        {unit && <small> {unit}</small>}
      </label>
      <input
        ref={inputRef}
        id={id}
        type="number"
        inputMode="decimal"
        step={step}
        min={min}
        max={max}
        readOnly={readOnly}
        value={draft ?? display}
        aria-invalid={invalid}
        aria-describedby={invalid ? `${id}-error` : undefined}
        onChange={(e) => {
          setDraft(e.target.value);
          setInvalid(false);
        }}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") {
            setDraft(display);
            setInvalid(false);
          }
        }}
      />
      {invalid && (
        <small id={`${id}-error`} role="alert">
          Masukkan {min}–{max}
          {unit && ` ${unit}`}.
        </small>
      )}
    </div>
  );
}
