"use client";
import React from "react";

export function DamageNumber({
  damage,
  side,
  isCritical
}: {
  damage: number;
  side: "player" | "enemy";
  isCritical?: boolean;
}) {
  return (
    <div
      className={`absolute ${side === "enemy" ? "right-10" : "left-10"} top-6 text-2xl font-black ${
        isCritical ? "text-yellow-300" : "text-red-500"
      } animate-damage-float`}
      style={{ textShadow: "2px 2px 4px rgba(0,0,0,0.6)" }}
    >
      -{damage}
      {isCritical && <span className="ml-1 text-xl">💥</span>}
    </div>
  );
}
