/**
 * Service pour appeler l'API Agent
 */

// Use environment variable or default to localhost:8000
const API_BASE = process.env.NEXT_PUBLIC_AGENT_API || 'http://localhost:8000';

import { Pokemon } from './pokemon-types';

export interface AgentResponse {
  [key: string]: any;
}

export const agentAPI = {
  /**
   * Analyser un Pokémon
   */
  async analyzePokemon(pokemonName: string, level: number = 50): Promise<AgentResponse> {
    console.log(`[AgentAPI] Analyzing ${pokemonName} at level ${level} via ${API_BASE}`);
    try {
      const response = await fetch(`${API_BASE}/api/pokemon/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pokemon_name: pokemonName,
        level: level
      })
    });
      
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[AgentAPI] Analyze failed: ${response.status} ${response.statusText}`, errorText);
      throw new Error(`Failed to analyze pokemon: ${response.status} ${errorText}`);
    }
    return response.json();
    } catch (e) {
      console.error('[AgentAPI] Exception in analyzePokemon:', e);
      throw e;
    }
  },
  
  /**
   * Comparer deux Pokémon
   */
  async comparePokemon(pokemon1: string, pokemon2: string, level: number = 50): Promise<AgentResponse> {
    const response = await fetch(`${API_BASE}/api/pokemon/compare`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pokemon1: pokemon1,
        pokemon2: pokemon2,
        level: level
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[AgentAPI] Compare failed: ${response.status} ${response.statusText}`, errorText);
      throw new Error(`Failed to compare pokemon: ${response.status} ${errorText}`);
    }
    return response.json();
  },
  
  /**
   * Construire une équipe
   */
  async buildTeam(level: number, mustInclude: string[] = [], numPokemon: number = 6): Promise<AgentResponse> {
    const response = await fetch(`${API_BASE}/api/team/build`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        level: level,
        must_include: mustInclude,
        num_pokemon: numPokemon
      })
    });
    
    if (!response.ok) throw new Error('Failed to build team');
    return response.json();
  },
  
  /**
   * Simuler une bataille
   */
  async simulateBattle(teamA: string[], teamB: string[], level: number): Promise<AgentResponse> {
    const response = await fetch(`${API_BASE}/api/battle/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        team_a: teamA,
        team_b: teamB,
        level: level
      })
    });
    
    if (!response.ok) throw new Error('Failed to simulate battle');
    return response.json();
  },
  
  /**
   * Optimiser équipe
   */
  async optimizeTeam(currentTeam: string[], battleResult: any, level: number): Promise<AgentResponse> {
    const response = await fetch(`${API_BASE}/api/team/optimize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        current_team: currentTeam,
        battle_result: battleResult,
        level: level
      })
    });
    
    if (!response.ok) throw new Error('Failed to optimize team');
    return response.json();
  },

  /**
   * Analyser un combat avec multi-agents
   */
  async analyzeBattle(battleResult: { playerTeam: Pokemon[], enemyTeam: Pokemon[], winner: string, level: number }, timeoutMs: number = 60000): Promise<AgentResponse> {
    console.log(`[AgentAPI] Analyzing battle via ${API_BASE}`);
    const body = JSON.stringify({
      player_team: battleResult.playerTeam.map((p) => p.name),
      enemy_team: battleResult.enemyTeam.map((p) => p.name),
      winner: battleResult.winner,
      level: battleResult.level || 50
    });

    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(`${API_BASE}/api/battle/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body,
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
          const errorText = await response.text();
          console.error(`Battle analysis failed: ${response.status} ${response.statusText}`, errorText);
          throw new Error(`Failed to analyze battle: ${response.status} ${errorText}`);
      }
      return response.json();
    } catch (error: any) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error(`L'analyse a pris trop de temps (timeout après ${timeoutMs/1000}s). Le backend est peut-être surchargé ou arrêté.`);
      }
      throw error;
    }
  }
};
