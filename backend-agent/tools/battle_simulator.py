"""
Simulateur de bataille
"""

from langchain.tools import tool
from .api_clients import PokeAPIClient, scale_stats_to_level
import json
import random

@tool
def simulate_pokemon_battle(team_a: str, team_b: str, level: int = 50) -> str:
    """Simule une bataille Pokémon"""
    
    team_a_names = [n.strip() for n in team_a.split(",")]
    team_b_names = [n.strip() for n in team_b.split(",")]
    
    # Récupérer données
    team_a_data = [PokeAPIClient.get_pokemon(n) for n in team_a_names]
    team_b_data = [PokeAPIClient.get_pokemon(n) for n in team_b_names]
    
    # Filtrer erreurs
    team_a_data = [p for p in team_a_data if "error" not in p]
    team_b_data = [p for p in team_b_data if "error" not in p]
    
    # Simuler 100 batailles
    num_sims = 100
    team_a_wins = 0
    
    pokemon_performance = {
        "team_a": {p["name"]: {"kos": 0, "deaths": 0, "damage": 0} for p in team_a_data},
        "team_b": {p["name"]: {"kos": 0, "deaths": 0, "damage": 0} for p in team_b_data}
    }
    
    for _ in range(num_sims):
        # Simulation simplifiée
        a_power = sum(scale_stats_to_level(p["base_stats"], level)["spa"] for p in team_a_data)
        b_power = sum(scale_stats_to_level(p["base_stats"], level)["spa"] for p in team_b_data)
        
        a_power *= random.uniform(0.85, 1.15)
        b_power *= random.uniform(0.85, 1.15)
        
        if a_power > b_power:
            team_a_wins += 1
            # Meilleur performeur team A
            best_a = max(team_a_data, key=lambda p: scale_stats_to_level(p["base_stats"], level)["spa"])
            pokemon_performance["team_a"][best_a["name"]]["kos"] += 2
            # Pire performeur team B
            worst_b = min(team_b_data, key=lambda p: scale_stats_to_level(p["base_stats"], level)["hp"])
            pokemon_performance["team_b"][worst_b["name"]]["deaths"] += 1
        else:
            best_b = max(team_b_data, key=lambda p: scale_stats_to_level(p["base_stats"], level)["spa"])
            pokemon_performance["team_b"][best_b["name"]]["kos"] += 2
            worst_a = min(team_a_data, key=lambda p: scale_stats_to_level(p["base_stats"], level)["hp"])
            pokemon_performance["team_a"][worst_a["name"]]["deaths"] += 1
    
    team_b_wins = num_sims - team_a_wins
    
    # Identifier MVP et underperformer
    mvp_a = max(pokemon_performance["team_a"].items(), key=lambda x: x[1]["kos"])
    worst_a = max(pokemon_performance["team_a"].items(), key=lambda x: x[1]["deaths"])
    mvp_b = max(pokemon_performance["team_b"].items(), key=lambda x: x[1]["kos"])
    worst_b = max(pokemon_performance["team_b"].items(), key=lambda x: x[1]["deaths"])
    
    result = {
        "team_a": team_a_names,
        "team_b": team_b_names,
        "level": level,
        "simulations": num_sims,
        "winner": "team_a" if team_a_wins > team_b_wins else "team_b",
        "team_a_wins": team_a_wins,
        "team_b_wins": team_b_wins,
        "team_a_win_rate": round(team_a_wins / num_sims * 100, 1),
        "team_b_win_rate": round(team_b_wins / num_sims * 100, 1),
        "mvp_team_a": {
            "name": mvp_a[0],
            "avg_kos": round(mvp_a[1]["kos"] / num_sims, 2),
            "reasoning": f"Highest KO rate in team A"
        },
        "worst_team_a": {
            "name": worst_a[0],
            "death_rate": round(worst_a[1]["deaths"] / num_sims * 100, 1),
            "reasoning": f"Highest death rate in team A"
        },
        "mvp_team_b": {
            "name": mvp_b[0],
            "avg_kos": round(mvp_b[1]["kos"] / num_sims, 2),
            "reasoning": f"Highest KO rate in team B"
        },
        "worst_team_b": {
            "name": worst_b[0],
            "death_rate": round(worst_b[1]["deaths"] / num_sims * 100, 1),
            "reasoning": f"Highest death rate in team B"
        }
    }
    
    return json.dumps(result, indent=2)
