"use client";
import React, { useMemo } from "react";

export default function Confetti({ count = 90 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }).map(() => ({
        left: Math.random() * 100,
        delay: Math.random() * 400,
        duration: 1200 + Math.random() * 1400,
        size: 6 + Math.random() * 8,
        color: ["#F59E0B", "#EF4444", "#10B981", "#3B82F6", "#F472B6"][
          Math.floor(Math.random() * 5)
        ],
        rotate: Math.random() * 360
      })),
    [count]
  );
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="absolute rounded-sm"
          style={{
            left: `${p.left}%`,
            top: "-20px",
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            transform: `rotate(${p.rotate}deg)`,
            animation: `confettiFall ${p.duration}ms ease-out ${p.delay}ms forwards`,
            boxShadow: `0 0 10px ${p.color}80`
          }}
        />
      ))}
    </div>
  );
}
