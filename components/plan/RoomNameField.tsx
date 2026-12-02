import { useEffect, useState } from "react";
import { ROOM_NAME_MAX_LENGTH } from "@/lib/plan/model";

export function RoomNameField({ label, value, onChange }: {
  label: string;
  value?: string;
  onChange: (value: string) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  useEffect(() => setDraft(null), [value]);

  return (
    <label className="ap-field">
      {label}
      <input
        type="text"
        value={draft ?? value ?? ""}
        maxLength={ROOM_NAME_MAX_LENGTH}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => {
          if (draft !== null && draft.trim() !== (value ?? "")) onChange(draft);
          setDraft(null);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing)
            event.currentTarget.blur();
          if (event.key === "Escape" && draft !== null) {
            event.preventDefault();
            setDraft(null);
          }
        }}
      />
    </label>
  );
}
