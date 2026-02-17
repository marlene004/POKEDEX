"use client";
import React from "react";
import { Pokemon } from "../types/pokemon";
import { HealthBar } from "./HealthBar";
import { TypeBadge } from "./TypeBadge";

export function PokemonCard({
  pokemon,
  side
}: {
  pokemon: Pokemon;
  side: "player" | "enemy";
}) {
  return (
    <div className="rounded-2xl p-4 backdrop-blur bg-white/5 border border-white/10 shadow-lg flex flex-col gap-2 min-w-[240px]">
      <div className="flex items-center justify-between">
        <div className="font-bold text-white text-lg">{pokemon.name}</div>
        <div className="text-white/80">Nv. {pokemon.level}</div>
      </div>
      <div className="flex gap-1">
        {pokemon.types.map((t) => (
          <TypeBadge key={t} type={t} />
        ))}
      </div>
      <div
        className={`flex items-center justify-${side === "player" ? "start" : "end"} py-2`}
      >
        <img
          src={pokemon.spriteUrl}
          alt={pokemon.name}
          className={`w-32 h-32 ${side === "player" ? "" : "scale-x-[-1]"} ${pokemon.fainted ? "opacity-30" : ""}`}
        />
      </div>
      <div className="text-white/80 text-sm">
        HP: {pokemon.currentHp}/{pokemon.stats.hp}
      </div>
      <HealthBar current={pokemon.currentHp} max={pokemon.stats.hp} />
    </div>
  );
}
