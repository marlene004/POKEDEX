"use client";
import { PokemonType } from "../types/pokemon";
import { getTypeEffectiveness } from "../lib/type-chart";

export function useTypeEffectiveness() {
  const effectiveness = (
    moveType: PokemonType,
    defenderTypes: PokemonType[]
  ) => {
    return getTypeEffectiveness(moveType, defenderTypes);
  };
  return { effectiveness };
}
