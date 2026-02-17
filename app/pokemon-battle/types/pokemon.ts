export type PokemonType =
  | "normal"
  | "fire"
  | "water"
  | "electric"
  | "grass"
  | "ice"
  | "fighting"
  | "poison"
  | "ground"
  | "flying"
  | "psychic"
  | "bug"
  | "rock"
  | "ghost"
  | "dragon"
  | "dark"
  | "steel"
  | "fairy";

export type MoveCategory = "physical" | "special" | "status";

export interface MoveEffect {
  kind:
    | "none"
    | "lower_attack"
    | "lower_defense"
    | "paralyze"
    | "burn"
    | "poison"
    | "sleep"
    | "boost_attack"
    | "boost_defense"
    | "boost_speed"
    | "recharge";
  magnitude?: number; // stages (+/-1, +/-2)
}

export interface Move {
  name: string;
  type: PokemonType;
  category: MoveCategory;
  power: number; // 0 for pure status
  accuracy: number; // 0..100
  pp: number;
  currentPp: number;
  effect?: MoveEffect;
  priority?: number; // default 0, higher goes first
}

export type StatusCondition =
  | "none"
  | "paralyzed"
  | "burned"
  | "poisoned"
  | "asleep"
  | "frozen"
  | "recharge";

export interface Stats {
  hp: number;
  attack: number;
  defense: number;
  spAttack: number;
  spDefense: number;
  speed: number;
}

export interface Pokemon {
  id: number;
  name: string;
  types: PokemonType[];
  level: number;
  baseStats: Stats; // species base stats
  stats: Stats; // calculated from level
  currentHp: number;
  moves: Move[];
  spriteUrl: string;
  statusCondition?: StatusCondition;
  experience: number;
  fainted?: boolean;
}

export interface Item {
  name: string;
  type: "healing" | "revive" | "status-cure" | "battle-boost";
  effect: (pokemon: Pokemon) => Pokemon;
  quantity: number;
}

export interface BattleResult {
  winner: "player" | "enemy" | "none";
}
