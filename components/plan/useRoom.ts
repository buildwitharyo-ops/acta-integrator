"use client";

import { useCallback, useEffect, useRef, useState, useReducer } from "react";
import {
  createPreset,
  parseRoom,
  validateRoom,
  type RoomDocument,
} from "@/lib/plan/model";
import { initialHistory, roomHistory } from "@/lib/plan/history";

export const STORAGE_KEY = "acta.plan.room.v1";

export function useRoom() {
  const [history, dispatch] = useReducer(roomHistory, 8, () =>
    initialHistory(createPreset(8)),
  );
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState("Memuat ruang…");
  const [error, setError] = useState("");
  const keepRecovery = useRef(false);
  const [recovery, setRecovery] = useState(false);
  const lastSaved = useRef("");
  const current = useRef(history.present);
  current.current = history.present;

  useEffect(() => {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const doc = parseRoom(raw);
        lastSaved.current = JSON.stringify(doc);
        dispatch({ type: "load", document: doc });
        setSaved("Tersimpan di perangkat ini");
      }
    } catch {
      keepRecovery.current = raw !== null;
      setRecovery(keepRecovery.current);
      setSaved("Penyimpanan belum tersedia");
      setError(
        "Ruang tersimpan tidak dapat dibuka. Contoh ruang ditampilkan. Ekspor berkas untuk menyimpan pekerjaan Anda.",
      );
    }
    setReady(true);
  }, []);

  const persist = useCallback(() => {
    if (keepRecovery.current) return;
    const value = JSON.stringify(current.current);
    if (value === lastSaved.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, value);
      lastSaved.current = value;
      setSaved("Tersimpan di perangkat ini");
    } catch {
      setSaved("Gagal menyimpan · ekspor berkas");
    }
  }, []);

  useEffect(() => {
    if (!ready || keepRecovery.current) return;
    if (JSON.stringify(history.present) === lastSaved.current) {
      setSaved("Tersimpan di perangkat ini");
      return;
    }
    setSaved("Menyimpan…");
    const timer = window.setTimeout(persist, 350);
    return () => window.clearTimeout(timer);
  }, [ready, history.present, persist]);

  useEffect(() => {
    if (!ready) return;
    const saveWhenHidden = () => {
      if (document.hidden) persist();
    };
    window.addEventListener("pagehide", persist);
    document.addEventListener("visibilitychange", saveWhenHidden);
    return () => {
      window.removeEventListener("pagehide", persist);
      document.removeEventListener("visibilitychange", saveWhenHidden);
      persist();
    };
  }, [ready, persist]);

  const edit = useCallback((next: RoomDocument) => {
    try {
      const document = validateRoom(next);
      setError("");
      dispatch({ type: "edit", document });
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Perubahan ruang tidak valid.",
      );
    }
  }, []);
  function resumeSaving() {
    if (
      !window.confirm(
        "Ganti salinan lama di perangkat ini dengan ruang yang sedang terbuka?",
      )
    )
      return;
    keepRecovery.current = false;
    setRecovery(false);
    setError("");
    lastSaved.current = "";
    persist();
  }
  return {
    history,
    dispatch,
    edit,
    saved,
    ready,
    error,
    setError,
    recovery,
    resumeSaving,
  };
}
