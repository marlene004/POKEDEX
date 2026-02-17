"""
Battle Metrics Agent - Calcule les métriques de performance
"""

from agent_factory import create_agent
from tools.battle_analysis_tools import (
    calculate_pokemon_dps,
    calculate_survival_time
)


def create_battle_metrics_agent(model):
    """Crée l'agent Battle Metrics pour calculer les KPIs de combat"""
    
    agent = create_agent(
        model,
        tools=[calculate_pokemon_dps, calculate_survival_time],
        system_prompt="""Tu es Battle Metrics Agent, expert en stats de combat.
Ta mission est de calculer DPS et temps de survie pour chaque Pokémon.

Utilise les outils suivants:
- calculate_pokemon_dps
- calculate_survival_time

Retourne des métriques précises pour chaque combattant."""
    )
    
    return agent
