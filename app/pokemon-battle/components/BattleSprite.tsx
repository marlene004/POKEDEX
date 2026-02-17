"use client";
import React from "react";
import { Pokemon } from "../types/pokemon";

interface BattleSpriteProps {
  pokemon: Pokemon;
  side: "player" | "enemy";
}

export function BattleSprite({ pokemon, side }: BattleSpriteProps) {
  return (
    <div className={`relative flex items-end justify-center ${side === "player" ? "animate-float" : "animate-float"}`}>
      <img
        src={pokemon.spriteUrl}
        alt={pokemon.name}
        className={`
          w-48 h-48 md:w-64 md:h-64 object-contain filter drop-shadow-2xl
          transition-all duration-500
          ${side === "enemy" ? "scale-x-[-1]" : ""}
          ${pokemon.fainted ? "opacity-30 grayscale blur-sm" : "opacity-100"}
        `}
      />
      {/* Shadow */}
      <div className="absolute -bottom-4 w-48 h-12 bg-black/40 blur-xl rounded-[100%] transform scale-y-50" />
    </div>
  );
}
