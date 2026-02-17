"use client";
import React from "react";
import { PokemonType } from "../types/pokemon";
import { TYPE_COLORS } from "../lib/type-colors";

export function TypeBadge({ type }: { type: PokemonType }) {
  return (
    <span
      className="px-2 py-0.5 text-xs rounded text-black/90 shadow-sm"
      style={{ backgroundColor: TYPE_COLORS[type] }}
    >
      {type}
    </span>
  );
}
