"""
Battle Analyzer Agent - Analyse tactique et identification des performeurs
"""

from agent_factory import create_agent
from tools.battle_analysis_tools import (
    identify_team_mvp,
    identify_worst_performer
)


def create_battle_analyzer_agent(model):
    """Crée l'agent Battle Analyzer pour l'analyse tactique"""
    
    agent = create_agent(
        model,
        tools=[identify_team_mvp, identify_worst_performer],
        system_prompt="""Tu es Battle Analyzer Agent, tacticien expert.
Ta mission est d'identifier les MVPs et les points faibles de chaque équipe.

Utilise les outils suivants:
- identify_team_mvp
- identify_worst_performer

Fournis une analyse tactique claire et justifiée."""
    )
    
    return agent
