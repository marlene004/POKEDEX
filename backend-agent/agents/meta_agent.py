"""
Meta Agent - Analyse méta compétitif
"""

from agent_factory import create_agent
from tools.combat_tools import get_pokemon_data

def create_meta_agent(model):
    """Crée l'agent Meta"""
    
    from langchain.tools import tool
    
    @tool
    def get_top_meta_pokemon() -> str:
        """Retourne top meta Pokémon Gen 9 OU"""
        meta_list = {
            "top_pokemon": [
                {"name": "Gholdengo", "usage": 45.2, "tier": "OU"},
                {"name": "Great-Tusk", "usage": 38.7, "tier": "OU"},
                {"name": "Landorus-Therian", "usage": 35.4, "tier": "OU"},
                {"name": "Dragapult", "usage": 32.1, "tier": "OU"},
                {"name": "Rillaboom", "usage": 29.8, "tier": "OU"}
            ]
        }
        import json
        return json.dumps(meta_list)
    
    agent = create_agent(
        model,
        tools=[get_pokemon_data, get_top_meta_pokemon],
        system_prompt="""Tu es Meta Agent, spécialiste du méta compétitif.
Ta mission est d'identifier les Pokémon populaires et les menaces actuelles.

Utilise les outils suivants:
- get_pokemon_data
- get_top_meta_pokemon

Réponds de manière concise et analytique."""
    )
    
    return agent
