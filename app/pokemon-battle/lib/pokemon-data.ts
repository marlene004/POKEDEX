import { Pokemon, PokemonType, Move } from "../types/pokemon";

type Species = {
  id: number;
  name: string;
  types: PokemonType[];
  baseStats: Pokemon["baseStats"];
  spriteSlug: string; // for pokemondb sprite url
  moves: Omit<Move, "currentPp">[];
};

const SPRITE_BASE = "https://img.pokemondb.net/sprites/black-white/animated";

export const SPECIES: Species[] = [
  {
    id: 1,
    name: "Bulbasaur",
    types: ["grass", "poison"],
    baseStats: {
      hp: 45,
      attack: 49,
      defense: 49,
      spAttack: 65,
      spDefense: 65,
      speed: 45
    },
    spriteSlug: "bulbasaur.gif",
    moves: [
      {
        name: "Tackle",
        type: "normal",
        category: "physical",
        power: 40,
        accuracy: 100,
        pp: 35
      },
      {
        name: "Vine Whip",
        type: "grass",
        category: "physical",
        power: 45,
        accuracy: 100,
        pp: 25
      },
      {
        name: "Leech Seed",
        type: "grass",
        category: "status",
        power: 0,
        accuracy: 90,
        pp: 10,
        effect: { kind: "lower_attack", magnitude: -1 }
      },
      {
        name: "Poison Powder",
        type: "poison",
        category: "status",
        power: 0,
        accuracy: 75,
        pp: 35,
        effect: { kind: "poison" }
      }
    ]
  },
  {
    id: 4,
    name: "Charmander",
    types: ["fire"],
    baseStats: {
      hp: 39,
      attack: 52,
      defense: 43,
      spAttack: 60,
      spDefense: 50,
      speed: 65
    },
    spriteSlug: "charmander.gif",
    moves: [
      {
        name: "Scratch",
        type: "normal",
        category: "physical",
        power: 40,
        accuracy: 100,
        pp: 35
      },
      {
        name: "Ember",
        type: "fire",
        category: "special",
        power: 40,
        accuracy: 100,
        pp: 25
      },
      {
        name: "Smokescreen",
        type: "normal",
        category: "status",
        power: 0,
        accuracy: 100,
        pp: 20,
        effect: { kind: "lower_defense", magnitude: -1 }
      },
      {
        name: "Flame Wheel",
        type: "fire",
        category: "physical",
        power: 60,
        accuracy: 100,
        pp: 25
      }
    ]
  },
  {
    id: 7,
    name: "Squirtle",
    types: ["water"],
    baseStats: {
      hp: 44,
      attack: 48,
      defense: 65,
      spAttack: 50,
      spDefense: 64,
      speed: 43
    },
    spriteSlug: "squirtle.gif",
    moves: [
      {
        name: "Tackle",
        type: "normal",
        category: "physical",
        power: 40,
        accuracy: 100,
        pp: 35
      },
      {
        name: "Water Gun",
        type: "water",
        category: "special",
        power: 40,
        accuracy: 100,
        pp: 25
      },
      {
        name: "Withdraw",
        type: "water",
        category: "status",
        power: 0,
        accuracy: 100,
        pp: 40,
        effect: { kind: "boost_defense", magnitude: 1 }
      },
      {
        name: "Bubble",
        type: "water",
        category: "special",
        power: 40,
        accuracy: 100,
        pp: 30
      }
    ]
  },
  {
    id: 25,
    name: "Pikachu",
    types: ["electric"],
    baseStats: {
      hp: 35,
      attack: 55,
      defense: 40,
      spAttack: 50,
      spDefense: 50,
      speed: 90
    },
    spriteSlug: "pikachu-f.gif",
    moves: [
      {
        name: "Quick Attack",
        type: "normal",
        category: "physical",
        power: 40,
        accuracy: 100,
        pp: 30,
        priority: 1
      },
      {
        name: "Thunder Shock",
        type: "electric",
        category: "special",
        power: 40,
        accuracy: 100,
        pp: 30
      },
      {
        name: "Thunder Wave",
        type: "electric",
        category: "status",
        power: 0,
        accuracy: 90,
        pp: 20,
        effect: { kind: "paralyze" }
      },
      {
        name: "Spark",
        type: "electric",
        category: "physical",
        power: 65,
        accuracy: 100,
        pp: 20
      }
    ]
  },
  {
    id: 133,
    name: "Eevee",
    types: ["normal"],
    baseStats: {
      hp: 55,
      attack: 55,
      defense: 50,
      spAttack: 45,
      spDefense: 65,
      speed: 55
    },
    spriteSlug: "eevee.gif",
    moves: [
      {
        name: "Tackle",
        type: "normal",
        category: "physical",
        power: 40,
        accuracy: 100,
        pp: 35
      },
      {
        name: "Quick Attack",
        type: "normal",
        category: "physical",
        power: 40,
        accuracy: 100,
        pp: 30,
        priority: 1
      },
      {
        name: "Bite",
        type: "dark",
        category: "physical",
        power: 60,
        accuracy: 100,
        pp: 25
      },
      {
        name: "Growl",
        type: "normal",
        category: "status",
        power: 0,
        accuracy: 100,
        pp: 40,
        effect: { kind: "lower_attack", magnitude: -1 }
      }
    ]
  },
  {
    id: 16,
    name: "Pidgey",
    types: ["normal", "flying"],
    baseStats: {
      hp: 40,
      attack: 45,
      defense: 40,
      spAttack: 35,
      spDefense: 35,
      speed: 56
    },
    spriteSlug: "pidgey.gif",
    moves: [
      {
        name: "Gust",
        type: "flying",
        category: "special",
        power: 40,
        accuracy: 100,
        pp: 35
      },
      {
        name: "Quick Attack",
        type: "normal",
        category: "physical",
        power: 40,
        accuracy: 100,
        pp: 30,
        priority: 1
      },
      {
        name: "Sand Attack",
        type: "ground",
        category: "status",
        power: 0,
        accuracy: 100,
        pp: 15,
        effect: { kind: "lower_defense", magnitude: -1 }
      },
      {
        name: "Wing Attack",
        type: "flying",
        category: "physical",
        power: 60,
        accuracy: 100,
        pp: 35
      }
    ]
  },
  // Enemy-focused species
  {
    id: 74,
    name: "Geodude",
    types: ["rock", "ground"],
    baseStats: {
      hp: 40,
      attack: 80,
      defense: 100,
      spAttack: 30,
      spDefense: 30,
      speed: 20
    },
    spriteSlug: "geodude.gif",
    moves: [
      {
        name: "Tackle",
        type: "normal",
        category: "physical",
        power: 40,
        accuracy: 100,
        pp: 35
      },
      {
        name: "Rock Throw",
        type: "rock",
        category: "physical",
        power: 50,
        accuracy: 90,
        pp: 15
      },
      {
        name: "Defense Curl",
        type: "normal",
        category: "status",
        power: 0,
        accuracy: 100,
        pp: 40,
        effect: { kind: "boost_defense", magnitude: 1 }
      },
      {
        name: "Mud-Slap",
        type: "ground",
        category: "special",
        power: 20,
        accuracy: 100,
        pp: 10
      }
    ]
  },
  {
    id: 41,
    name: "Zubat",
    types: ["poison", "flying"],
    baseStats: {
      hp: 40,
      attack: 45,
      defense: 35,
      spAttack: 30,
      spDefense: 40,
      speed: 55
    },
    spriteSlug: "zubat.gif",
    moves: [
      {
        name: "Leech Life",
        type: "bug",
        category: "physical",
        power: 20,
        accuracy: 100,
        pp: 15
      },
      {
        name: "Bite",
        type: "dark",
        category: "physical",
        power: 60,
        accuracy: 100,
        pp: 25
      },
      {
        name: "Supersonic",
        type: "normal",
        category: "status",
        power: 0,
        accuracy: 55,
        pp: 20,
        effect: { kind: "lower_attack", magnitude: -1 }
      },
      {
        name: "Wing Attack",
        type: "flying",
        category: "physical",
        power: 60,
        accuracy: 100,
        pp: 35
      }
    ]
  },
  {
    id: 92,
    name: "Gastly",
    types: ["ghost", "poison"],
    baseStats: {
      hp: 30,
      attack: 35,
      defense: 30,
      spAttack: 100,
      spDefense: 35,
      speed: 80
    },
    spriteSlug: "gastly.gif",
    moves: [
      {
        name: "Lick",
        type: "ghost",
        category: "physical",
        power: 30,
        accuracy: 100,
        pp: 30
      },
      {
        name: "Confuse Ray",
        type: "ghost",
        category: "status",
        power: 0,
        accuracy: 100,
        pp: 10,
        effect: { kind: "lower_attack", magnitude: -1 }
      },
      {
        name: "Night Shade",
        type: "ghost",
        category: "special",
        power: 40,
        accuracy: 100,
        pp: 15
      },
      {
        name: "Acid",
        type: "poison",
        category: "special",
        power: 40,
        accuracy: 100,
        pp: 30
      }
    ]
  },
  {
    id: 129,
    name: "Magikarp",
    types: ["water"],
    baseStats: {
      hp: 20,
      attack: 10,
      defense: 55,
      spAttack: 15,
      spDefense: 20,
      speed: 80
    },
    spriteSlug: "magikarp.gif",
    moves: [
      {
        name: "Splash",
        type: "normal",
        category: "status",
        power: 0,
        accuracy: 100,
        pp: 40
      },
      {
        name: "Tackle",
        type: "normal",
        category: "physical",
        power: 40,
        accuracy: 100,
        pp: 35
      },
      {
        name: "Flail",
        type: "normal",
        category: "physical",
        power: 50,
        accuracy: 100,
        pp: 15
      },
      {
        name: "Bounce",
        type: "flying",
        category: "physical",
        power: 85,
        accuracy: 85,
        pp: 5
      }
    ]
  }
];

export function spriteUrl(slug: string) {
  return `${SPRITE_BASE}/${slug}`;
}
