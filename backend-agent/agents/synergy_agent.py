"""
Synergy Agent - Analyse d'équipe
"""

from agent_factory import create_agent
from tools.team_tools import analyze_team_weaknesses, suggest_pokemon_for_team

def create_synergy_agent(model):
    """Crée l'agent Synergy"""
    
    agent = create_agent(
        model,
        tools=[analyze_team_weaknesses, suggest_pokemon_for_team],
        system_prompt="""Tu es Synergy Agent, spécialiste des équipes.
Ton rôle est d'analyser les faiblesses et suggérer des Pokémon pour compléter l'équipe.

IMPORTANT: Adapte tes recommandations au niveau de difficulté.
- Gen 1 & 2 UNIQUEMENT (Kanto/Johto).
- PAS de Pokémon Gen 3+ (Rillaboom, Dragapult, etc.).

Format de réponse: Liste des 3 Pokémon suggérés, un par ligne.

Utilise les outils suivants:
- analyze_team_weaknesses
- suggest_pokemon_for_team"""
    )
    
    return agent
