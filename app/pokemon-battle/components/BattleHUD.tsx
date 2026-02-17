"use client";
import React from "react";
import { Pokemon } from "../types/pokemon";
import { HealthBar } from "./HealthBar";
import { TypeBadge } from "./TypeBadge";

interface BattleHUDProps {
  pokemon: Pokemon;
  side: "player" | "enemy";
}

export function BattleHUD({ pokemon, side }: BattleHUDProps) {
  return (
    <div
      className={`
        bg-slate-900/60 backdrop-blur-md border border-white/10 rounded-xl p-4 shadow-xl min-w-[280px]
        transform transition-all duration-300
        ${pokemon.fainted ? "opacity-50 grayscale" : "opacity-100"}
      `}
    >
      <div className="flex justify-between items-baseline mb-1">
        <span className="text-lg font-bold text-white drop-shadow-md">{pokemon.name}</span>
        <span className="text-sm text-yellow-400 font-mono">Nv.{pokemon.level}</span>
      </div>
      
      <div className="flex gap-1 mb-2">
         {pokemon.types.map((t) => (
           <TypeBadge key={t} type={t} />
         ))}
      </div>

      <HealthBar current={pokemon.currentHp} max={pokemon.stats.hp} />
      
      <div className="flex justify-end mt-1 text-xs text-slate-300 font-mono">
        {pokemon.currentHp} / {pokemon.stats.hp}
      </div>
    </div>
  );
}
