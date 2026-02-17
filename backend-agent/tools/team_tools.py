"""
Tools d'analyse d'équipe
"""

from langchain.tools import tool
from .api_clients import PokeAPIClient
import json

@tool
def analyze_team_weaknesses(team_pokemon: str) -> str:
    """Analyse faiblesses d'une équipe"""
    names = [n.strip() for n in team_pokemon.split(",")]
    
    team_data = []
    for name in names:
        data = PokeAPIClient.get_pokemon(name)
        if "error" not in data:
            team_data.append(data)
    
    # Compter faiblesses
    weakness_map = {
        "Electric": ["Ground"],
        "Water": ["Electric", "Grass"],
        "Fire": ["Water", "Ground", "Rock"],
        "Flying": ["Electric", "Ice", "Rock"],
        "Grass": ["Fire", "Ice", "Flying", "Bug", "Poison"],
        "Ground": ["Water", "Grass", "Ice"],
        "Psychic": ["Bug", "Ghost", "Dark"],
        "Fighting": ["Flying", "Psychic", "Fairy"],
        "Dragon": ["Ice", "Dragon", "Fairy"],
        "Steel": ["Fire", "Fighting", "Ground"],
        "Fairy": ["Poison", "Steel"],
        "Dark": ["Fighting", "Bug", "Fairy"],
        "Ghost": ["Ghost", "Dark"],
        "Bug": ["Fire", "Flying", "Rock"],
        "Poison": ["Ground", "Psychic"],
        "Ice": ["Fire", "Fighting", "Rock", "Steel"],
        "Rock": ["Water", "Grass", "Fighting", "Ground", "Steel"],
        "Normal": ["Fighting"]
    }
    
    all_weaknesses = {}
    for pokemon in team_data:
        for ptype in pokemon["types"]:
            for weakness in weakness_map.get(ptype, []):
                if weakness not in all_weaknesses:
                    all_weaknesses[weakness] = []
                all_weaknesses[weakness].append(pokemon["name"])
    
    shared = {k: v for k, v in all_weaknesses.items() if len(v) >= 2}
    
    result = {
        "team": [p["name"] for p in team_data],
        "shared_weaknesses": shared,
        "severity": "HIGH" if len(shared) >= 2 else "MEDIUM" if len(shared) == 1 else "LOW"
    }
    
    return json.dumps(result, indent=2)


@tool
def suggest_pokemon_for_team(current_team: str, weakness_type: str) -> str:
    """Suggère Pokémon pour combler faiblesse"""
    
    suggestions = {
        "Ground": ["Zapdos", "Corviknight", "Dragonite"],
        "Electric": ["Gastrodon", "Rillaboom", "Clodsire"],
        "Rock": ["Landorus-Therian", "Great-Tusk"],
        "Ice": ["Heatran", "Corviknight"],
        "Fire": ["Gyarados", "Swampert"],
        "Water": ["Ferrothorn", "Rillaboom"],
        "Grass": ["Charizard", "Talonflame"],
        "Fighting": ["Dragonite", "Togekiss"],
        "Psychic": ["Tyranitar", "Bisharp"],
        "Dark": ["Lucario", "Togekiss"],
        "Fairy": ["Heatran", "Corviknight"],
        "Dragon": ["Clefable", "Togekiss"],
        "Bug": ["Charizard", "Corviknight"],
        "Poison": ["Garchomp", "Alakazam"]
    }
    
    candidates = suggestions.get(weakness_type, ["Ditto"])
    
    result = {
        "current_team": current_team,
        "weakness_to_cover": weakness_type,
        "suggestions": candidates[:3]
    }
    
    return json.dumps(result, indent=2)
