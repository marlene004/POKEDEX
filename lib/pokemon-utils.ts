
import { Pokemon } from "./pokemon-types";

interface PokemonApiResponse {
  id: number;
  name: string;
  sprites: {
    front_default: string;
  };
  types: Array<{
    type: {
      name: string;
    };
  }>;
  stats: Array<{
    base_stat: number;
    stat: {
      name: string;
    };
  }>;
}

export async function fetchPokemonDetails(url: string | string): Promise<Pokemon | null> {
  try {
    // specific cache for pokemon details
    const finalUrl = url.startsWith("http") ? url : `https://pokeapi.co/api/v2/pokemon/${url.toLowerCase()}`;
    const res = await fetch(finalUrl);
    if (!res.ok) return null;
    
    const data: PokemonApiResponse = await res.json();

    const stats = data.stats.reduce(
      (acc, stat) => {
        acc[stat.stat.name] = stat.base_stat;
        return acc;
      },
      {} as Record<string, number>
    );

    return {
      id: data.id || parseInt(finalUrl.split("/").filter(Boolean).pop() || "0"), // handle numeric id safely
      name: data.name,
      sprite: data.sprites.front_default,
      types: data.types.map((t) => t.type.name),
      hp: stats.hp || 100,
      maxHp: stats.hp || 100,
      attack: stats.attack || 50,
      defense: stats.defense || 50
    };
  } catch {
    return null;
  }
}
