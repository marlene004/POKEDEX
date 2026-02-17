export interface Pokemon {
  id: number;
  name: string;
  sprite: string;
  types: string[];
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  level?: number; // Added level property
}

export interface Attack {
  name: string;
  type: string;
  power: number;
}

export const ATTACKS: Attack[] = [
  { name: "Charge", type: "normal", power: 40 },
  { name: "Pistolet à O", type: "water", power: 40 },
  { name: "Flammèche", type: "fire", power: 40 },
  { name: "Fouet Lianes", type: "grass", power: 45 },
  { name: "Éclair", type: "electric", power: 40 },
  { name: "Vive-Attaque", type: "normal", power: 40 },
  { name: "Tranch'Herbe", type: "grass", power: 55 }, 
  { name: "Morsure", type: "dark", power: 60 },
  { name: "Psyko", type: "psychic", power: 90 },
  { name: "Séisme", type: "ground", power: 100 },
  { name: "Tonnerre", type: "electric", power: 90 },
  { name: "Lance-Flammes", type: "fire", power: 90 },
  { name: "Hydrocanon", type: "water", power: 110 }
];

export const TYPE_COLORS: Record<string, string> = {
  normal: "bg-gray-400 hover:bg-gray-500",
  fire: "bg-orange-500 hover:bg-orange-600",
  water: "bg-blue-500 hover:bg-blue-600",
  grass: "bg-green-500 hover:bg-green-600",
  electric: "bg-yellow-400 hover:bg-yellow-500",
  ice: "bg-cyan-400 hover:bg-cyan-500",
  fighting: "bg-red-700 hover:bg-red-800",
  poison: "bg-purple-500 hover:bg-purple-600",
  ground: "bg-amber-600 hover:bg-amber-700",
  flying: "bg-indigo-400 hover:bg-indigo-500",
  psychic: "bg-pink-500 hover:bg-pink-600",
  bug: "bg-lime-500 hover:bg-lime-600",
  rock: "bg-stone-500 hover:bg-stone-600",
  ghost: "bg-purple-700 hover:bg-purple-800",
  dragon: "bg-indigo-600 hover:bg-indigo-700",
  dark: "bg-gray-700 hover:bg-gray-800",
  steel: "bg-slate-400 hover:bg-slate-500",
  fairy: "bg-pink-300 hover:bg-pink-400"
};

export const TYPE_BADGE_COLORS: Record<string, string> = {
  normal: "bg-gray-400",
  fire: "bg-orange-500",
  water: "bg-blue-500",
  grass: "bg-green-500",
  electric: "bg-yellow-400 text-gray-900",
  ice: "bg-cyan-400",
  fighting: "bg-red-700",
  poison: "bg-purple-500",
  ground: "bg-amber-600",
  flying: "bg-indigo-400",
  psychic: "bg-pink-500",
  bug: "bg-lime-500",
  rock: "bg-stone-500",
  ghost: "bg-purple-700",
  dragon: "bg-indigo-600",
  dark: "bg-gray-700",
  steel: "bg-slate-400",
  fairy: "bg-pink-300 text-gray-900"
};

export function getTypeEffectiveness(
  attackType: string,
  defenderTypes: string[]
): number {
  const effectiveness: Record<string, Record<string, number>> = {
    fire: { grass: 2, bug: 2, ice: 2, steel: 2, water: 0.5, fire: 0.5, rock: 0.5, dragon: 0.5 },
    water: { fire: 2, ground: 2, rock: 2, water: 0.5, grass: 0.5, dragon: 0.5 },
    grass: { water: 2, ground: 2, rock: 2, fire: 0.5, grass: 0.5, poison: 0.5, flying: 0.5, bug: 0.5, dragon: 0.5, steel: 0.5 },
    electric: { water: 2, flying: 2, electric: 0.5, grass: 0.5, dragon: 0.5, ground: 0 },
    ice: { grass: 2, ground: 2, flying: 2, dragon: 2, fire: 0.5, water: 0.5, ice: 0.5, steel: 0.5 },
    fighting: { normal: 2, ice: 2, rock: 2, dark: 2, steel: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, fairy: 0.5, ghost: 0 },
    poison: { grass: 2, fairy: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0 },
    ground: { fire: 2, electric: 2, poison: 2, rock: 2, steel: 2, grass: 0.5, bug: 0.5, flying: 0 },
    flying: { grass: 2, fighting: 2, bug: 2, electric: 0.5, rock: 0.5, steel: 0.5 },
    psychic: { fighting: 2, poison: 2, psychic: 0.5, steel: 0.5, dark: 0 },
    bug: { grass: 2, psychic: 2, dark: 2, fire: 0.5, fighting: 0.5, poison: 0.5, flying: 0.5, ghost: 0.5, steel: 0.5, fairy: 0.5 },
    rock: { fire: 2, ice: 2, flying: 2, bug: 2, fighting: 0.5, ground: 0.5, steel: 0.5 },
    ghost: { psychic: 2, ghost: 2, dark: 0.5, normal: 0 },
    dragon: { dragon: 2, steel: 0.5, fairy: 0 },
    dark: { psychic: 2, ghost: 2, fighting: 0.5, dark: 0.5, fairy: 0.5 },
    steel: { ice: 2, rock: 2, fairy: 2, fire: 0.5, water: 0.5, electric: 0.5, steel: 0.5 },
    fairy: { fighting: 2, dragon: 2, dark: 2, fire: 0.5, poison: 0.5, steel: 0.5 }
  };

  let multiplier = 1;
  for (const defType of defenderTypes) {
    if (effectiveness[attackType]?.[defType] !== undefined) {
      multiplier *= effectiveness[attackType][defType];
    }
  }
  return multiplier;
}

export function calculateDamage(
  attackPower: number,
  attackType: string,
  attackerAttack: number,
  defenderDefense: number,
  defenderTypes: string[],
  attackerLevel: number = 50
): number {
  // Standard Gen 5+ formula approximation
  // Damage = (((2 * Level / 5 + 2) * Power * A / D) / 50 + 2) * Modifier
  const levelFactor = (2 * attackerLevel) / 5 + 2;
  const statRatio = attackerAttack / defenderDefense;
  
  const baseDamage = ((levelFactor * attackPower * statRatio) / 50) + 2;
  
  const typeMultiplier = getTypeEffectiveness(attackType, defenderTypes);
  const randomFactor = 0.85 + Math.random() * 0.15;
  
  // STAB (Same Type Attack Bonus) - assuming 1.5 if we knew attacker types, but simplified here
  
  return Math.max(1, Math.floor(baseDamage * typeMultiplier * randomFactor));
}

export interface LevelConfig {
  id: number;
  name?: string; // Display name for the level
  title: string;
  portrait?: string;
  story?: string;
  theme?: string; // visual theme key used by UI
  hpMultiplier: number;
  attackMultiplier: number;
  aiLevel: number; // 0 = dumb, 1 = normal, 2 = smart
  enemyExtraTurnChance?: number; // chance [0..1] enemy performs a bonus attack
}

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: "Dresseur Débutant",
    title: "Dresseur Débutant",
    portrait: "/portraits/beginner.svg",
    story: "Un jeune dresseur enthousiaste fait ses premiers pas dans l'arène.",
    theme: "meadow",
    hpMultiplier: 0.85,
    attackMultiplier: 0.9,
    aiLevel: 0,
    enemyExtraTurnChance: 0
  },
  {
    id: 2,
    name: "Dresseur Expert",
    title: "Dresseur Expert",
    portrait: "/portraits/expert.svg",
    story: "Un stratège confirmé teste votre capacité à anticiper ses coups.",
    theme: "dojo",
    hpMultiplier: 1.15,
    attackMultiplier: 1.1,
    aiLevel: 1,
    enemyExtraTurnChance: 0.05
  },
  {
    id: 3,
    name: "Champion",
    title: "Champion",
    portrait: "/portraits/champion.svg",
    story: "Un champion local manie les types avec une précision redoutable.",
    theme: "stadium",
    hpMultiplier: 1.3,
    attackMultiplier: 1.25,
    aiLevel: 1,
    enemyExtraTurnChance: 0.1
  },
  {
    id: 4,
    name: "Maître Pokémon",
    title: "Maître Pokémon",
    portrait: "/portraits/master.svg",
    story: "Le maître de la région impose un rythme impitoyable et des combos.",
    theme: "mountain",
    hpMultiplier: 1.55,
    attackMultiplier: 1.45,
    aiLevel: 2,
    enemyExtraTurnChance: 0.2
  },
  {
    id: 5,
    name: "Boss Légendaire",
    title: "Boss Légendaire",
    portrait: "/portraits/boss.svg",
    story:
      "Un adversaire d'une autre époque. Son aura écrase l'arène toute entière.",
    theme: "temple",
    hpMultiplier: 1.9,
    attackMultiplier: 1.7,
    aiLevel: 2,
    enemyExtraTurnChance: 0.3
  }
];
