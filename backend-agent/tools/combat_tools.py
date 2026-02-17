"""
Tools combat avec appels API
"""

from langchain.tools import tool
from .api_clients import PokeAPIClient, scale_stats_to_level
import json

@tool
def get_pokemon_data(pokemon_name: str) -> str:
    """Récupère données Pokémon depuis PokéAPI"""
    data = PokeAPIClient.get_pokemon(pokemon_name)
    return json.dumps(data, indent=2)


@tool
def compare_two_pokemon(pokemon1_name: str, pokemon2_name: str, level: int = 50) -> str:
    """Compare deux Pokémon côte à côte"""
    p1 = PokeAPIClient.get_pokemon(pokemon1_name)
    p2 = PokeAPIClient.get_pokemon(pokemon2_name)
    
    if "error" in p1 or "error" in p2:
        return json.dumps({"error": "One or both Pokemon not found"})
    
    # Scale stats
    p1_stats = scale_stats_to_level(p1["base_stats"], level)
    p2_stats = scale_stats_to_level(p2["base_stats"], level)
    
    # Type matchups
    p1_vs_p2 = PokeAPIClient.get_type_effectiveness(p1["types"][0], p2["types"])
    p2_vs_p1 = PokeAPIClient.get_type_effectiveness(p2["types"][0], p1["types"])
    
    comparison = {
        "pokemon1": {
            "name": p1["name"],
            "types": p1["types"],
            "stats_at_level": p1_stats,
            "sprite": p1["sprite"]
        },
        "pokemon2": {
            "name": p2["name"],
            "types": p2["types"],
            "stats_at_level": p2_stats,
            "sprite": p2["sprite"]
        },
        "matchup_analysis": {
            f"{p1['name']}_vs_{p2['name']}": f"{p1_vs_p2}x effectiveness",
            f"{p2['name']}_vs_{p1['name']}": f"{p2_vs_p1}x effectiveness"
        },
        "stat_comparison": {
            "hp_advantage": p1["name"] if p1_stats["hp"] > p2_stats["hp"] else p2["name"],
            "speed_advantage": p1["name"] if p1_stats["spe"] > p2_stats["spe"] else p2["name"],
            "offense_advantage": p1["name"] if p1_stats["spa"] > p2_stats["spa"] else p2["name"]
        },
        "level": level
    }
    
    return json.dumps(comparison, indent=2)


@tool
def calculate_damage(attacker: str, move_type: str, move_power: int, defender: str, level: int = 50) -> str:
    """Calcule dégâts d'une attaque"""
    att_data = PokeAPIClient.get_pokemon(attacker)
    def_data = PokeAPIClient.get_pokemon(defender)
    
    if "error" in att_data or "error" in def_data:
        return json.dumps({"error": "Pokemon not found"})
    
    att_stats = scale_stats_to_level(att_data["base_stats"], level)
    def_stats = scale_stats_to_level(def_data["base_stats"], level)
    
    # Formule simplifiée
    base = ((2 * level / 5 + 2) * move_power * att_stats["spa"] / def_stats["spd"] / 50 + 2)
    
    stab = 1.5 if move_type in att_data["types"] else 1.0
    type_eff = PokeAPIClient.get_type_effectiveness(move_type, def_data["types"])
    
    min_damage = int(base * stab * type_eff * 0.85)
    max_damage = int(base * stab * type_eff * 1.0)
    
    result = {
        "attacker": attacker,
        "defender": defender,
        "move_type": move_type,
        "move_power": move_power,
        "damage_range": f"{min_damage}-{max_damage}",
        "is_ohko": min_damage >= def_stats["hp"],
        "type_effectiveness": type_eff,
        "level": level
    }
    
    return json.dumps(result, indent=2)
