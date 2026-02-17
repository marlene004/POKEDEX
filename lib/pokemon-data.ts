export const POKEMON_DATABASE = [
  // === STARTERS GEN 1 ===
  {
    id: 1,
    name: "Bulbizarre",
    types: ["grass", "poison"],
    stats: {
      hp: 45,
      attack: 49,
      defense: 49,
      spAttack: 65,
      spDefense: 65,
      speed: 45
    },
    moves: [
      { name: "Charge", type: "normal", power: 40, pp: 35 },
      { name: "Fouet Lianes", type: "grass", power: 45, pp: 25 },
      { name: "Lance-Soleil", type: "grass", power: 120, pp: 10 },
      { name: "Bomb-Beurk", type: "poison", power: 90, pp: 10 }
    ]
  },
  {
    id: 4,
    name: "Salamèche",
    types: ["fire"],
    stats: {
      hp: 39,
      attack: 52,
      defense: 43,
      spAttack: 60,
      spDefense: 50,
      speed: 65
    },
    moves: [
      { name: "Griffe", type: "normal", power: 40, pp: 35 },
      { name: "Flammèche", type: "fire", power: 40, pp: 25 },
      { name: "Lance-Flammes", type: "fire", power: 90, pp: 15 },
      { name: "Dracochoc", type: "dragon", power: 85, pp: 10 }
    ]
  },
  {
    id: 7,
    name: "Carapuce",
    types: ["water"],
    stats: {
      hp: 44,
      attack: 48,
      defense: 65,
      spAttack: 50,
      spDefense: 64,
      speed: 43
    },
    moves: [
      { name: "Charge", type: "normal", power: 40, pp: 35 },
      { name: "Pistolet à O", type: "water", power: 40, pp: 25 },
      { name: "Hydrocanon", type: "water", power: 110, pp: 5 },
      { name: "Morsure", type: "dark", power: 60, pp: 25 }
    ]
  },
  // === ÉVOLUTIONS STARTERS ===
  {
    id: 6,
    name: "Dracaufeu",
    types: ["fire", "flying"],
    stats: {
      hp: 78,
      attack: 84,
      defense: 78,
      spAttack: 109,
      spDefense: 85,
      speed: 100
    },
    moves: [
      { name: "Griffe", type: "normal", power: 40, pp: 35 },
      { name: "Danse Flamme", type: "fire", power: 35, pp: 15 },
      { name: "Déflagration", type: "fire", power: 110, pp: 5 },
      { name: "Vol", type: "flying", power: 90, pp: 15 }
    ]
  },
  {
    id: 9,
    name: "Tortank",
    types: ["water"],
    stats: {
      hp: 79,
      attack: 83,
      defense: 100,
      spAttack: 85,
      spDefense: 105,
      speed: 78
    },
    moves: [
      { name: "Charge", type: "normal", power: 40, pp: 35 },
      { name: "Bulles d'O", type: "water", power: 40, pp: 30 },
      { name: "Hydrocanon", type: "water", power: 110, pp: 5 },
      { name: "Ultralaser", type: "normal", power: 150, pp: 5 }
    ]
  },
  // === ÉLECTRIQUE ===
  {
    id: 25,
    name: "Pikachu",
    types: ["electric"],
    stats: {
      hp: 35,
      attack: 55,
      defense: 40,
      spAttack: 50,
      spDefense: 50,
      speed: 90
    },
    moves: [
      { name: "Vive-Attaque", type: "normal", power: 40, pp: 30 },
      { name: "Éclair", type: "electric", power: 40, pp: 30 },
      { name: "Fatal-Foudre", type: "electric", power: 110, pp: 10 },
      { name: "Cage-Éclair", type: "electric", power: 0, pp: 20 }
    ]
  },
  {
    id: 26,
    name: "Raichu",
    types: ["electric"],
    stats: {
      hp: 60,
      attack: 90,
      defense: 55,
      spAttack: 90,
      spDefense: 80,
      speed: 110
    },
    moves: [
      { name: "Éclair", type: "electric", power: 40, pp: 30 },
      { name: "Tonnerre", type: "electric", power: 90, pp: 15 },
      { name: "Fatal-Foudre", type: "electric", power: 110, pp: 10 },
      { name: "Poing-Éclair", type: "electric", power: 75, pp: 15 }
    ]
  },
  // === PSY ===
  {
    id: 65,
    name: "Alakazam",
    types: ["psychic"],
    stats: {
      hp: 55,
      attack: 50,
      defense: 45,
      spAttack: 135,
      spDefense: 95,
      speed: 120
    },
    moves: [
      { name: "Choc Mental", type: "psychic", power: 50, pp: 25 },
      { name: "Psyko", type: "psychic", power: 90, pp: 10 },
      { name: "Rafale Psy", type: "psychic", power: 65, pp: 20 },
      { name: "Ball'Ombre", type: "ghost", power: 80, pp: 15 }
    ]
  },
  // === COMBAT ===
  {
    id: 68,
    name: "Mackogneur",
    types: ["fighting"],
    stats: {
      hp: 90,
      attack: 130,
      defense: 80,
      spAttack: 65,
      spDefense: 85,
      speed: 55
    },
    moves: [
      { name: "Poing Karaté", type: "fighting", power: 50, pp: 25 },
      { name: "Dynamopoing", type: "fighting", power: 100, pp: 5 },
      { name: "Séisme", type: "ground", power: 100, pp: 10 },
      { name: "Surpuissance", type: "fighting", power: 120, pp: 5 }
    ]
  },
  // === SPECTRE ===
  {
    id: 94,
    name: "Ectoplasma",
    types: ["ghost", "poison"],
    stats: {
      hp: 60,
      attack: 65,
      defense: 60,
      spAttack: 130,
      spDefense: 75,
      speed: 110
    },
    moves: [
      { name: "Léchouille", type: "ghost", power: 30, pp: 30 },
      { name: "Ball'Ombre", type: "ghost", power: 80, pp: 15 },
      { name: "Dévorêve", type: "psychic", power: 100, pp: 15 },
      { name: "Bomb-Beurk", type: "poison", power: 90, pp: 10 }
    ]
  },
  // === EAU/GLACE ===
  {
    id: 131,
    name: "Lokhlass",
    types: ["water", "ice"],
    stats: {
      hp: 130,
      attack: 85,
      defense: 80,
      spAttack: 85,
      spDefense: 95,
      speed: 60
    },
    moves: [
      { name: "Pistolet à O", type: "water", power: 40, pp: 25 },
      { name: "Laser Glace", type: "ice", power: 90, pp: 10 },
      { name: "Surf", type: "water", power: 90, pp: 15 },
      { name: "Blizzard", type: "ice", power: 110, pp: 5 }
    ]
  },
  // === NORMAL ===
  {
    id: 143,
    name: "Ronflex",
    types: ["normal"],
    stats: {
      hp: 160,
      attack: 110,
      defense: 65,
      spAttack: 65,
      spDefense: 110,
      speed: 30
    },
    moves: [
      { name: "Charge", type: "normal", power: 40, pp: 35 },
      { name: "Plaquage", type: "normal", power: 85, pp: 15 },
      { name: "Ultralaser", type: "normal", power: 150, pp: 5 },
      { name: "Séisme", type: "ground", power: 100, pp: 10 }
    ]
  },
  // === DRAGON ===
  {
    id: 149,
    name: "Dracolosse",
    types: ["dragon", "flying"],
    stats: {
      hp: 91,
      attack: 134,
      defense: 95,
      spAttack: 100,
      spDefense: 100,
      speed: 80
    },
    moves: [
      { name: "Dracochoc", type: "dragon", power: 85, pp: 10 },
      { name: "Colère", type: "dragon", power: 120, pp: 10 },
      { name: "Ouragan", type: "flying", power: 110, pp: 10 },
      { name: "Ultralaser", type: "normal", power: 150, pp: 5 }
    ]
  },
  // === FEU ===
  {
    id: 59,
    name: "Arcanin",
    types: ["fire"],
    stats: {
      hp: 90,
      attack: 110,
      defense: 80,
      spAttack: 100,
      spDefense: 80,
      speed: 95
    },
    moves: [
      { name: "Flammèche", type: "fire", power: 40, pp: 25 },
      { name: "Lance-Flammes", type: "fire", power: 90, pp: 15 },
      { name: "Boutefeu", type: "fire", power: 120, pp: 15 },
      { name: "Vitesse Extrême", type: "normal", power: 80, pp: 5 }
    ]
  },
  {
    id: 38,
    name: "Feunard",
    types: ["fire"],
    stats: {
      hp: 73,
      attack: 76,
      defense: 75,
      spAttack: 81,
      spDefense: 100,
      speed: 100
    },
    moves: [
      { name: "Flammèche", type: "fire", power: 40, pp: 25 },
      { name: "Lance-Flammes", type: "fire", power: 90, pp: 15 },
      { name: "Déflagration", type: "fire", power: 110, pp: 5 },
      { name: "Ball'Ombre", type: "ghost", power: 80, pp: 15 }
    ]
  },
  // === PLANTE ===
  {
    id: 103,
    name: "Noadkoko",
    types: ["grass", "psychic"],
    stats: {
      hp: 95,
      attack: 95,
      defense: 85,
      spAttack: 125,
      spDefense: 75,
      speed: 55
    },
    moves: [
      { name: "Fouet Lianes", type: "grass", power: 45, pp: 25 },
      { name: "Lance-Soleil", type: "grass", power: 120, pp: 10 },
      { name: "Psyko", type: "psychic", power: 90, pp: 10 },
      { name: "Bomb'Beurk", type: "poison", power: 90, pp: 10 }
    ]
  },
  {
    id: 71,
    name: "Empiflor",
    types: ["grass", "poison"],
    stats: {
      hp: 80,
      attack: 105,
      defense: 65,
      spAttack: 100,
      spDefense: 70,
      speed: 70
    },
    moves: [
      { name: "Fouet Lianes", type: "grass", power: 45, pp: 25 },
      { name: "Tranch'Herbe", type: "grass", power: 55, pp: 25 },
      { name: "Lance-Soleil", type: "grass", power: 120, pp: 10 },
      { name: "Acide", type: "poison", power: 40, pp: 30 }
    ]
  },
  // === EAU/VOL ===
  {
    id: 130,
    name: "Léviator",
    types: ["water", "flying"],
    stats: {
      hp: 95,
      attack: 125,
      defense: 79,
      spAttack: 60,
      spDefense: 100,
      speed: 81
    },
    moves: [
      { name: "Morsure", type: "dark", power: 60, pp: 25 },
      { name: "Hydrocanon", type: "water", power: 110, pp: 5 },
      { name: "Ouragan", type: "flying", power: 110, pp: 10 },
      { name: "Colère", type: "dragon", power: 120, pp: 10 }
    ]
  },
  // === INSECTE ===
  {
    id: 12,
    name: "Papilusion",
    types: ["bug", "flying"],
    stats: {
      hp: 60,
      attack: 45,
      defense: 50,
      spAttack: 90,
      spDefense: 80,
      speed: 70
    },
    moves: [
      { name: "Choc Venin", type: "poison", power: 15, pp: 35 },
      { name: "Poudre Toxik", type: "poison", power: 0, pp: 35 },
      { name: "Papillodanse", type: "bug", power: 0, pp: 20 },
      { name: "Bourdon", type: "bug", power: 90, pp: 10 }
    ]
  },
  // === POISON/SOL ===
  {
    id: 34,
    name: "Nidoking",
    types: ["poison", "ground"],
    stats: {
      hp: 81,
      attack: 102,
      defense: 77,
      spAttack: 85,
      spDefense: 75,
      speed: 85
    },
    moves: [
      { name: "Coud'Korne", type: "normal", power: 65, pp: 25 },
      { name: "Séisme", type: "ground", power: 100, pp: 10 },
      { name: "Bomb'Beurk", type: "poison", power: 90, pp: 10 },
      { name: "Mégacorne", type: "bug", power: 120, pp: 10 }
    ]
  },
  // === ROCHE/SOL ===
  {
    id: 112,
    name: "Rhinoféros",
    types: ["ground", "rock"],
    stats: {
      hp: 105,
      attack: 130,
      defense: 120,
      spAttack: 45,
      spDefense: 45,
      speed: 40
    },
    moves: [
      { name: "Coud'Korne", type: "normal", power: 65, pp: 25 },
      { name: "Séisme", type: "ground", power: 100, pp: 10 },
      { name: "Éboulement", type: "rock", power: 75, pp: 10 },
      { name: "Mégacorne", type: "bug", power: 120, pp: 10 }
    ]
  },
  // === NORMAL/VOL ===
  {
    id: 18,
    name: "Roucarnage",
    types: ["normal", "flying"],
    stats: {
      hp: 83,
      attack: 80,
      defense: 75,
      spAttack: 70,
      spDefense: 70,
      speed: 101
    },
    moves: [
      { name: "Vive-Attaque", type: "normal", power: 40, pp: 30 },
      { name: "Cru-Aile", type: "flying", power: 60, pp: 35 },
      { name: "Ouragan", type: "flying", power: 110, pp: 10 },
      { name: "Ultralaser", type: "normal", power: 150, pp: 5 }
    ]
  }
];

export function getRandomTeam(count: number = 3, excludeIds: number[] = []) {
  const available = POKEMON_DATABASE.filter((p) => !excludeIds.includes(p.id));
  const shuffled = [...available].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
