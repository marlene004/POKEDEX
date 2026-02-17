"use client";
import { Pokemon } from "../types/pokemon";
import { SPECIES, spriteUrl } from "../lib/pokemon-data";
import { calculateStatsFromLevel } from "../lib/battle-engine";

export function createPokemonFromSpecies(
  speciesId: number,
  level: number
): Pokemon {
  const sp = SPECIES.find((s) => s.id === speciesId);
  if (!sp) throw new Error(`Species ${speciesId} not found`);
  const stats = calculateStatsFromLevel(sp.baseStats, level);
  const moves = sp.moves.map((m) => ({ ...m, currentPp: m.pp }));
  return {
    id: sp.id,
    name: sp.name,
    types: sp.types,
    level,
    baseStats: sp.baseStats,
    stats,
    currentHp: stats.hp,
    moves,
    spriteUrl: spriteUrl(sp.spriteSlug),
    statusCondition: undefined,
    experience: 0,
    fainted: false
  };
}

export function createTeam(list: { id: number; level: number }[]): Pokemon[] {
  return list.map(({ id, level }) => createPokemonFromSpecies(id, level));
}
