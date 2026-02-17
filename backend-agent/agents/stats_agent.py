"""
Stats Agent - Calculs et optimisations
"""

from agent_factory import create_agent
from tools.combat_tools import get_pokemon_data, calculate_damage, compare_two_pokemon

def create_stats_agent(model):
    """Crée l'agent Stats"""
    
    agent = create_agent(
        model,
        tools=[get_pokemon_data, calculate_damage, compare_two_pokemon],
        system_prompt="""Tu es Stats Agent, spécialiste des calculs.
Ta mission est de comparer les stats et calculer les dégâts.

Utilise les outils suivants:
- get_pokemon_data
- calculate_damage
- compare_two_pokemon

Réponds avec des chiffres précis et des comparaisons claires."""
    )
    
    return agent
