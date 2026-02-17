import { Move, Pokemon, StatusCondition } from "../types/pokemon";
import { getTypeEffectiveness } from "./type-chart";

export function calculateStatsFromLevel(
  base: Pokemon["baseStats"],
  level: number
) {
  // Simplified Gen formula assuming IV=31, EV=0 for clarity
  const IV = 31;
  const EV = 0;
  const calc = (b: number, isHp = false) => {
    if (isHp) {
      return (
        Math.floor(((2 * b + IV + Math.floor(EV / 4)) * level) / 100) +
        level +
        10
      );
    }
    return Math.floor(((2 * b + IV + Math.floor(EV / 4)) * level) / 100) + 5;
  };
  return {
    hp: calc(base.hp, true),
    attack: calc(base.attack),
    defense: calc(base.defense),
    spAttack: calc(base.spAttack),
    spDefense: calc(base.spDefense),
    speed: calc(base.speed)
  };
}

export function hasStab(attacker: Pokemon, move: Move) {
  return attacker.types.includes(move.type);
}

export function isPhysical(move: Move) {
  return move.category === "physical";
}

export function criticalHit(): boolean {
  // ~6.25%
  return Math.random() < 0.0625;
}

export function rollAccuracy(move: Move): boolean {
  return Math.random() * 100 <= move.accuracy;
}

export function randomModifier(): number {
  return 0.85 + Math.random() * 0.15; // 0.85..1.0
}

export function burnModifier(attacker: Pokemon, move: Move): number {
  if (attacker.statusCondition === "burned" && isPhysical(move)) return 0.5;
  return 1;
}

export function computeDamage(
  attacker: Pokemon,
  defender: Pokemon,
  move: Move
): {
  damage: number;
  isCritical: boolean;
  effectiveness: number;
} {
  const A = isPhysical(move) ? attacker.stats.attack : attacker.stats.spAttack;
  const D = isPhysical(move)
    ? defender.stats.defense
    : defender.stats.spDefense;

  const level = attacker.level;
  const power = move.power;
  const base =
    Math.floor((((2 * level) / 5 + 2) * power * (A / Math.max(1, D))) / 50) + 2;

  const stab = hasStab(attacker, move) ? 1.5 : 1;
  const effectiveness = getTypeEffectiveness(move.type, defender.types);
  const crit = criticalHit();
  const critMult = crit ? 1.5 : 1;
  const rand = randomModifier();
  const burn = burnModifier(attacker, move);

  let dmg = Math.floor(base * stab * effectiveness * critMult * rand * burn);
  if (dmg < 1) dmg = 1;

  return { damage: dmg, isCritical: crit, effectiveness };
}

export function applyStatusEffect(
  defender: Pokemon,
  effect?: Move["effect"]
): StatusCondition | undefined {
  if (!effect || effect.kind === "none") return defender.statusCondition;
  switch (effect.kind) {
    case "paralyze":
      return defender.statusCondition ?? "paralyzed";
    case "burn":
      return defender.statusCondition ?? "burned";
    case "poison":
      return defender.statusCondition ?? "poisoned";
    case "sleep":
      return defender.statusCondition ?? "asleep";
    case "recharge":
      return "recharge";
    default:
      return defender.statusCondition;
  }
}

export function applyStatStage(
  attacker: Pokemon,
  defender: Pokemon,
  effect?: Move["effect"]
) {
  if (!effect) return { attacker, defender };
  const stageMult = (stages: number) => {
    // Simplified stage multipliers: +/-1 -> 1.5/0.66
    if (stages > 0) return 1 + 0.5 * stages;
    if (stages < 0) return 1 / (1 + 0.5 * Math.abs(stages));
    return 1;
  };
  switch (effect.kind) {
    case "lower_attack":
      return {
        attacker,
        defender: {
          ...defender,
          stats: {
            ...defender.stats,
            attack: Math.max(
              1,
              Math.floor(
                defender.stats.attack * stageMult(effect.magnitude ?? -1)
              )
            )
          }
        }
      };
    case "lower_defense":
      return {
        attacker,
        defender: {
          ...defender,
          stats: {
            ...defender.stats,
            defense: Math.max(
              1,
              Math.floor(
                defender.stats.defense * stageMult(effect.magnitude ?? -1)
              )
            )
          }
        }
      };
    case "boost_attack":
      return {
        attacker: {
          ...attacker,
          stats: {
            ...attacker.stats,
            attack: Math.floor(
              attacker.stats.attack * stageMult(effect.magnitude ?? 1)
            )
          }
        },
        defender
      };
    case "boost_defense":
      return {
        attacker: {
          ...attacker,
          stats: {
            ...attacker.stats,
            defense: Math.floor(
              attacker.stats.defense * stageMult(effect.magnitude ?? 1)
            )
          }
        },
        defender
      };
    case "boost_speed":
      return {
        attacker: {
          ...attacker,
          stats: {
            ...attacker.stats,
            speed: Math.floor(
              attacker.stats.speed * stageMult(effect.magnitude ?? 1)
            )
          }
        },
        defender
      };
    default:
      return { attacker, defender };
  }
}

export function canAct(pokemon: Pokemon): boolean {
  if (pokemon.statusCondition === "asleep") return Math.random() < 0.25; // 25% wakes to act
  if (pokemon.statusCondition === "paralyzed") return Math.random() < 0.75; // 25% full paralysis
  if (pokemon.statusCondition === "frozen") return Math.random() < 0.2; // 20% thaw
  if (pokemon.statusCondition === "recharge") return false;
  return true;
}
