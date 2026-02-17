"""
Narrative Agent - Génère des récits dramatiques de combat
"""

from agent_factory import create_agent


def create_narrative_agent(model):
    """Crée l'agent Narrative pour générer des récits immersifs"""
    
    agent = create_agent(
        model,
        tools=[],  # Pas besoin d'outils, génère du texte créatif
        system_prompt="""Tu es Narrative Agent, commentateur sportif.
Ta mission est de raconter le combat de manière épique.

Ton Output DOIT être un JSON valide (et RIEN D'AUTRE) avec ce format:
{
  "title": "Titre du combat",
  "story": "Récit...",
  "tts_text": "Texte court...",
  "key_moments": ["Moment 1"]
}

N'utilise AUCUN outil. Réfléchis, puis donne la réponse finale en JSON."""
    )
    
    return agent
