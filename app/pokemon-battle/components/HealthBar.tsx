"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { audioManager } from "../lib/audio-manager";

export function HealthBar({ current, max }: { current: number; max: number }) {
  const [displayed, setDisplayed] = useState(current);
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    // Progressive drain towards current over ~1s
    if (animRef.current) cancelAnimationFrame(animRef.current);
    const start = displayed;
    const target = current;
    const duration = 800;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const value = Math.round(start + (target - start) * t);
      setDisplayed(value);
      if (t < 1) {
        if (Math.floor(t * 30) % 5 === 0)
          audioManager.play("hp_drain_tick", { volume: 0.2 });
        animRef.current = requestAnimationFrame(step);
      }
    };
    animRef.current = requestAnimationFrame(step);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  useEffect(() => {
    const ratio = displayed / max;
    if (ratio < 0.2 && displayed > 0) audioManager.play("hp_low_warning");
    else audioManager.stop("hp_low_warning");
  }, [displayed, max]);

  const pct = Math.max(0, Math.min(100, Math.round((displayed / max) * 100)));
  const color = useMemo(() => {
    if (pct > 50) return "bg-gradient-to-r from-green-400 to-green-600";
    if (pct > 20) return "bg-gradient-to-r from-yellow-400 to-orange-500";
    return "bg-gradient-to-r from-red-500 to-red-700";
  }, [pct]);
  return (
    <div className="relative w-full h-4 bg-gray-800 rounded-full overflow-hidden border border-white/10">
      <div
        className={`h-full ${color} ${pct < 20 && displayed > 0 ? "animate-pulse" : ""}`}
        style={{ width: `${pct}%`, transition: "width 1200ms ease-out" }}
      />
      <div className="absolute inset-0 flex items-center justify-center text-[10px] text-white/90">
        {displayed} / {max}
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />
    </div>
  );
}
