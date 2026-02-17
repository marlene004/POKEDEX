"""
Outils d'analyse de combat
"""

from langchain.tools import tool
from typing import Dict, List
import json


@tool
def calculate_pokemon_dps(pokemon_name: str, attack_stat: int, num_turns: int, kos: int) -> str:
    """Calcule le DPS (Damage Per Second) d'un Pokémon durant un combat
    
    Args:
        pokemon_name: Nom du Pokémon
        attack_stat: Statistique d'attaque
        num_turns: Nombre de tours joués
        kos: Nombre de KOs réalisés
    """
    if num_turns == 0:
        dps = 0
    else:
        # DPS simplifié basé sur l'attaque et les KOs
        dps = round((attack_stat * 0.5 + kos * 20) / max(num_turns, 1), 2)
    
    return json.dumps({
        "pokemon": pokemon_name,
        "dps": dps,
        "kos": kos,
        "turns_played": num_turns
    })


@tool
def calculate_survival_time(pokemon_name: str, hp: int, max_hp: int, turns_survived: int) -> str:
    """Calcule le temps de survie d'un Pokémon
    
    Args:
        pokemon_name: Nom du Pokémon
        hp: HP restants
        max_hp: HP maximum
        turns_survived: Nombre de tours survécus
    """
    survival_rate = round((hp / max_hp) * 100, 1) if max_hp > 0 else 0
    
    return json.dumps({
        "pokemon": pokemon_name,
        "turns_survived": turns_survived,
        "hp_remaining": hp,
        "max_hp": max_hp,
        "survival_rate": survival_rate,
        "status": "alive" if hp > 0 else "fainted"
    })


@tool
def identify_team_mvp(team_name: str, team_members: str, metrics: str) -> str:
    """Identifie le MVP (Most Valuable Player) d'une équipe
    
    Args:
        team_name: Nom de l'équipe (player/enemy)
        team_members: Liste des Pokémon (JSON string)
        metrics: Métriques de performance (JSON string)
    """
    members = json.loads(team_members)
    perf_data = json.loads(metrics)
    
    # Calculer un score MVP basé sur DPS, KOs, et survie
    best_score = -1
    mvp = None
    
    for pokemon in members:
        name = pokemon.lower()
        dps = perf_data.get(name, {}).get("dps", 0)
        kos = perf_data.get(name, {}).get("kos", 0)
        survival = perf_data.get(name, {}).get("survival_rate", 0)
        
        # Score MVP = DPS * 0.4 + KOs * 15 + Survie * 0.3
        score = dps * 0.4 + kos * 15 + survival * 0.3
        
        if score > best_score:
            best_score = score
            mvp = {
                "name": pokemon,
                "dps": dps,
                "kos": kos,
                "survival_rate": survival,
                "mvp_score": round(score, 2)
            }
    
    return json.dumps({
        "team": team_name,
        "mvp": mvp,
        "reasoning": f"Score MVP de {mvp['mvp_score']} grâce à {mvp['kos']} KOs et un DPS de {mvp['dps']}"
    })


@tool
def identify_worst_performer(team_name: str, team_members: str, metrics: str) -> str:
    """Identifie le pire performeur d'une équipe
    
    Args:
        team_name: Nom de l'équipe (player/enemy)
        team_members: Liste des Pokémon (JSON string)
        metrics: Métriques de performance (JSON string)
    """
    members = json.loads(team_members)
    perf_data = json.loads(metrics)
    
    # Trouver le Pokémon avec le plus faible impact
    worst_score = float('inf')
    worst = None
    
    for pokemon in members:
        name = pokemon.lower()
        dps = perf_data.get(name, {}).get("dps", 0)
        kos = perf_data.get(name, {}).get("kos", 0)
        survival = perf_data.get(name, {}).get("survival_rate", 100)
        
        # Score faible = faible DPS + peu de KOs + mort rapide
        score = dps * 0.4 + kos * 15 + survival * 0.3
        
        if score < worst_score:
            worst_score = score
            death_rate = 100 - survival
            worst = {
                "name": pokemon,
                "dps": dps,
                "kos": kos,
                "death_rate": round(death_rate, 1),
                "impact_score": round(score, 2)
            }
    
    return json.dumps({
        "team": team_name,
        "worst": worst,
        "reasoning": f"Faible impact avec seulement {worst['kos']} KO(s) et {worst['death_rate']}% de taux de mort"
    })


@tool
def analyze_type_synergy(team_members: str, opponent_types: str) -> str:
    """Analyse les synergies de types d'une équipe
    
    Args:
        team_members: Liste des Pokémon avec leurs types (JSON string)
        opponent_types: Types de l'équipe adverse (JSON string)
    """
    team = json.loads(team_members)
    opponents = json.loads(opponent_types)
    
    # Analyse simplifiée des synergies
    type_coverage = set()
    for pokemon in team:
        if "types" in pokemon:
            type_coverage.update(pokemon["types"])
    
    synergies = {
        "type_diversity": len(type_coverage),
        "coverage": list(type_coverage),
        "has_good_coverage": len(type_coverage) >= 3,
        "recommendation": "Bonne diversité de types" if len(type_coverage) >= 3 else "Manque de diversité de types"
    }
    
    return json.dumps(synergies)
