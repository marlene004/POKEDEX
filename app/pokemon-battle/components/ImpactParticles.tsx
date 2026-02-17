"use client";
import React from "react";
import { PokemonType } from "../types/pokemon";
import { TYPE_COLORS } from "../lib/type-colors";

export function ImpactParticles({
  type,
  side,
  effectiveness
}: {
  type: PokemonType;
  side: "player" | "enemy";
  effectiveness: number;
}) {
  const count = effectiveness > 1 ? 24 : effectiveness < 1 ? 12 : 18;
  const color = TYPE_COLORS[type];
  return (
    <div className="absolute inset-0 pointer-events-none">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className={`absolute w-2 h-2 rounded-full`}
          style={{
            left: side === "enemy" ? "65%" : "35%",
            top: "35%",
            backgroundColor: color,
            boxShadow: `0 0 12px ${color}`,
            transform: `translate(${(Math.random() - 0.5) * 160}px, ${(Math.random() - 0.5) * 120}px)`,
            opacity: 0,
            animation: `particle-pop 800ms ease-out ${i * 20}ms forwards`
          }}
        />
      ))}
    </div>
  );
}
