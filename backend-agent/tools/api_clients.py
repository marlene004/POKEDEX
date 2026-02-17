"""
Clients API pour récupérer données Pokémon
"""

import requests
from typing import Dict, List

class PokeAPIClient:
    """Client pour PokéAPI officiel"""
    
    BASE_URL = "https://pokeapi.co/api/v2"
    
    @staticmethod
    def get_pokemon(pokemon_name: str) -> Dict:
        """Récupère données Pokémon depuis PokéAPI"""
        url = f"{PokeAPIClient.BASE_URL}/pokemon/{pokemon_name.lower()}"
        
        try:
            response = requests.get(url, timeout=10)
            response.raise_for_status()
            data = response.json()
            
            return {
                "id": data["id"],
                "name": data["name"].capitalize(),
                "types": [t["type"]["name"].capitalize() for t in data["types"]],
                "base_stats": {
                    "hp": data["stats"][0]["base_stat"],
                    "atk": data["stats"][1]["base_stat"],
                    "def": data["stats"][2]["base_stat"],
                    "spa": data["stats"][3]["base_stat"],
                    "spd": data["stats"][4]["base_stat"],
                    "spe": data["stats"][5]["base_stat"]
                },
                "abilities": [a["ability"]["name"] for a in data["abilities"]],
                "moves": [m["move"]["name"] for m in data["moves"][:20]],
                "sprite": data["sprites"]["front_default"],
                "weight": data["weight"],
                "height": data["height"]
            }
        except Exception as e:
            return {"error": f"Pokemon not found: {str(e)}"}
    
    @staticmethod
    def get_type_effectiveness(attack_type: str, defender_types: List[str]) -> float:
        """Calcule multiplicateur de type"""
        url = f"{PokeAPIClient.BASE_URL}/type/{attack_type.lower()}"
        
        try:
            response = requests.get(url, timeout=10)
            response.raise_for_status()
            data = response.json()
            
            damage_relations = data["damage_relations"]
            multiplier = 1.0
            
            for def_type in defender_types:
                def_lower = def_type.lower()
                
                if any(t["name"] == def_lower for t in damage_relations["no_damage_to"]):
                    multiplier = 0.0
                    break
                elif any(t["name"] == def_lower for t in damage_relations["double_damage_to"]):
                    multiplier *= 2.0
                elif any(t["name"] == def_lower for t in damage_relations["half_damage_to"]):
                    multiplier *= 0.5
            
            return multiplier
        except:
            return 1.0


def scale_stats_to_level(base_stats: dict, level: int) -> dict:
    """Scale stats au niveau demandé"""
    evs = {"hp": 4, "atk": 0, "def": 0, "spa": 252, "spd": 0, "spe": 252}
    ivs = 31
    
    hp = int(((2 * base_stats["hp"] + ivs + evs["hp"] / 4) * level / 100) + level + 10)
    atk = int(((2 * base_stats["atk"] + ivs + evs["atk"] / 4) * level / 100 + 5))
    def_ = int(((2 * base_stats["def"] + ivs + evs["def"] / 4) * level / 100 + 5))
    spa = int(((2 * base_stats["spa"] + ivs + evs["spa"] / 4) * level / 100 + 5) * 1.1)
    spd = int(((2 * base_stats["spd"] + ivs + evs["spd"] / 4) * level / 100 + 5))
    spe = int(((2 * base_stats["spe"] + ivs + evs["spe"] / 4) * level / 100 + 5) * 1.1)
    
    return {"hp": hp, "atk": atk, "def": def_, "spa": spa, "spd": spd, "spe": spe}
