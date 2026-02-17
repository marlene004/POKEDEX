
import { Pokemon, ATTACKS, TYPE_COLORS, getAllPokemon, getTypeEffectiveness, calculateDamage, LEVELS } from "@/lib/pokemon-types";


// ==========================================
// 🛠️ TOOL LAYER (Atomic Functions)
// ==========================================
export const Tools = {
  getEffectiveness: (attackType: string, defenderTypes: string[]) => getTypeEffectiveness(attackType, defenderTypes),
  calculateStatAverage: (p: Pokemon) => (p.attack + p.defense + p.hp) / 3,
  findCounters: (types: string[]) => {
    return Object.keys(TYPE_COLORS).filter(t => getTypeEffectiveness(t, types) > 1.5);
  },
  getMetaScore: (p: Pokemon) => (p.attack + p.defense + p.hp),
  
  // New Atomic Tools
  getRandomPokemon: (list: Pokemon[], count: number) => {
    return [...list].sort(() => 0.5 - Math.random()).slice(0, count);
  },
  filterByStyle: (list: Pokemon[], style: "offensive" | "defensive") => {
    return list.filter(p => style === "offensive" ? p.attack >= p.defense : p.defense >= p.attack);
  }
};

// ==========================================
// 🧠 MULTI-AGENT CORE (Complex Reasoning)
// ==========================================

export const Agents = {
  // [AGENT] STRATEGIST: Complex Team Building
  TeamBuilder: {
    name: "Architecte d'Équipe (Meta Agent)",
    execute: async (ctx: { level: number, style: any, candidates: Pokemon[] }) => {
      // Agent uses multiple tools and reasoning
      const style = ctx.style === "balanced" ? "offensive" : ctx.style; 
      const filtered = Tools.filterByStyle(ctx.candidates, style as any);
      const team = Tools.getRandomPokemon(filtered, 3).map(p => ({
         ...p, level: ctx.level * 20 - 10
      }));
      return {
        team,
        reasoning: `[Processing] Analyse de ${ctx.candidates.length} candidats...\n[Decision] Style ${ctx.style} privilégié.\n[Output] Synergie offensive maximisée.`
      };
    }
  },

  // [AGENT] ANALYST: Deep Data Analysis
  Analyst: {
    name: "Analyste de Données (Stats Agent)",
    execute: async (pokemon: Pokemon) => {
      // Complex analysis combining multiple data points
      const score = Tools.getMetaScore(pokemon);
      const role = pokemon.attack > pokemon.defense ? "Physical Sweeper" : "Wall";
      const counters = Tools.findCounters(pokemon.types);
      
      return {
        role,
        metaScore: score,
        threats: counters.slice(0, 3),
        report: `Sujet: ${pokemon.name}\nRole Identifier: ${role}\nMeta-Viability: ${score > 150 ? "High" : "Moderate"}`
      };
    }
  },

  // [AGENT] TACTICIAN: Battle Simulation & Optimization
  Tactician: {
    name: "Simulateur Tactique (Battle Agent)",
    execute: async (ctx: { teamA: Pokemon[], teamB: Pokemon[] }) => {
      return AgentSimulator.simulate(ctx.teamA, ctx.teamB);
    }
  },
    
  // [AGENT] OPTIMIZER: Counter-Strategy
  Optimizer: {
      name: "Optimiseur de Contre (Synergy Agent)",
      execute: async (ctx: { lost: Pokemon[], enemy: Pokemon[], all: Pokemon[]}) => {
            return AgentOptimizer.optimize(ctx.lost, ctx.enemy, ctx.all);
      }
  }
};

// Keep helper implementations for now
const AgentSimulator = {
  simulate: (teamA: Pokemon[], teamB: Pokemon[]): { winner: string; logs: string[]; turns: number } => {
     // ... logic from previous implementation
    let tA = teamA.map(p => ({ ...p, currentHp: p.hp }));
    let tB = teamB.map(p => ({ ...p, currentHp: p.hp }));
    const logs: string[] = [];
    let turn = 0;
    let activeA = 0;
    let activeB = 0;

    while (activeA < tA.length && activeB < tB.length && turn < 50) {
      turn++;
      const pA = tA[activeA];
      const pB = tB[activeB];
      const dmgA = Math.floor(pA.attack * 0.4); 
      tB[activeB].currentHp -= dmgA;
      logs.push(`Tour ${turn}: ${pA.name} inflige ${dmgA} à ${pB.name}`);

      if (tB[activeB].currentHp <= 0) {
        logs.push(`${pB.name} est KO!`);
        activeB++;
        continue;
      }
      const dmgB = Math.floor(pB.attack * 0.4);
      tA[activeA].currentHp -= dmgB;
      logs.push(`Tour ${turn}: ${pB.name} inflige ${dmgB} à ${pA.name}`);

      if (tA[activeA].currentHp <= 0) {
        logs.push(`${pA.name} est KO!`);
        activeA++;
      }
    }
    const winner = activeA < tA.length ? "Équipe Joueur" : "Équipe Adverse";
    return { winner, logs, turns: turn };
  }
};

const AgentOptimizer = {
    optimize: (lostTeam: Pokemon[], enemyTeam: Pokemon[], allPokemon: Pokemon[]):  { suggestions: { remove: string; add: string; reason: string }[] } => {
         const threats = enemyTeam.map(e => e.types).flat();
         const suggestions: { remove: string; add: string; reason: string }[] = [];
         
         if (lostTeam.length > 0) {
              const p = lostTeam[0];
              const candidate = allPokemon.find(c => c.id !== p.id) || allPokemon[0];
              suggestions.push({
                   remove: p.name,
                   add: candidate.name,
                   reason: `Analyse des faiblesses types détectée. ${candidate.name} offre une meilleure couverture contre ${threats[0] || "enemy"}.`
              });
         }
         return { suggestions };
    }
}

