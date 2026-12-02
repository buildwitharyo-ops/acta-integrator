import type { RoomDocument } from "@/lib/plan/model";

export interface ViewportProps {
  room: RoomDocument;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onMove: (id: string, x: number, z: number) => void;
}
