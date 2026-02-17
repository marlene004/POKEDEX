"use client";
import React, { useMemo } from "react";

export function RainEffect({ drops = 80 }: { drops?: number }) {
  const lines = useMemo(() => Array.from({ length: drops }).map((_, i) => ({
    left: Math.random() * 100,
    delay: Math.random() * 600,
    duration: 1000 + Math.random() * 1200,
    length: 30 + Math.random() * 30,
    opacity: 0.2 + Math.random() * 0.5,
  })), [drops]);
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {lines.map((d, i) => (
        <span
          key={i}
          className="absolute"
          style={{
            left: `${d.left}%`,
            top: '-40px',
            width: 2,
            height: d.length,
            opacity: d.opacity,
            background: 'linear-gradient(to bottom, rgba(255,255,255,0.0), rgba(255,255,255,0.8))',
            filter: 'blur(0.5px)',
            transform: 'rotate(12deg)',
            animation: `rainFall ${d.duration}ms linear ${d.delay}ms infinite`,
          }}
        />
      ))}
    </div>
  );
}
