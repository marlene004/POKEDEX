"use client";
import { useCallback } from "react";

export function useScreenShake() {
  const shake = useCallback((intensity: "light" | "medium" | "heavy") => {
    const arena = document.getElementById("battle-arena");
    if (!arena) return;
    const cls =
      intensity === "heavy"
        ? "shake-heavy"
        : intensity === "medium"
          ? "shake-medium"
          : "shake-light";
    arena.classList.add(cls);
    setTimeout(
      () => arena.classList.remove(cls),
      intensity === "heavy" ? 600 : intensity === "medium" ? 400 : 250
    );
  }, []);
  return { shake };
}
