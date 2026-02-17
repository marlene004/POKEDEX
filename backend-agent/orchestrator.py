"""
Orchestrator Engine - Coordonne TOUS les agents
"""

from langchain_mistralai.chat_models import ChatMistralAI
from agent_factory import create_agent
from langchain.tools import tool
import os

from agents.meta_agent import create_meta_agent
from agents.stats_agent import create_stats_agent
from agents.synergy_agent import create_synergy_agent
from agents.battle_metrics_agent import create_battle_metrics_agent
from agents.battle_analyzer_agent import create_battle_analyzer_agent
from agents.narrative_agent import create_narrative_agent

from tools.combat_tools import get_pokemon_data, compare_two_pokemon, calculate_damage
from tools.team_tools import analyze_team_weaknesses, suggest_pokemon_for_team
from tools.battle_simulator import simulate_pokemon_battle
from tools.battle_analysis_tools import (
    calculate_pokemon_dps,
    calculate_survival_time,
    identify_team_mvp,
    identify_worst_performer
)


class OrchestratorEngine:
    def __init__(self, api_key: str):
        os.environ["MISTRAL_API_KEY"] = api_key
        # FORCE streaming=False to avoid AssertionError in LangChain/Mistral integration
        self.model = ChatMistralAI(model="open-mistral-7b", streaming=False)
        
        # Créer TOUS les agents (existants + nouveaux)
        self.meta_agent = create_meta_agent(self.model)
        self.stats_agent = create_stats_agent(self.model)
        self.synergy_agent = create_synergy_agent(self.model)
        
        # Nouveaux agents pour l'analyse de combat
        self.battle_metrics_agent = create_battle_metrics_agent(self.model)
        self.battle_analyzer_agent = create_battle_analyzer_agent(self.model)
        self.narrative_agent = create_narrative_agent(self.model)
        
        # Tools pour délégation aux agents existants
        @tool
        def meta_agent_tool(task: str) -> str:
            """Délègue à Meta Agent pour connaissances Pokémon"""
            print(f"\n[ORCHESTRATOR] 🔄 Delegating to META AGENT: {task}")
            result = self.meta_agent.invoke({"input": task})
            print(f"[META AGENT] ✅ Task completed")
            return result["output"]
        
        @tool
        def stats_agent_tool(task: str) -> str:
            """Délègue à Stats Agent pour calculs et comparaisons"""
            print(f"\n[ORCHESTRATOR] 🔄 Delegating to STATS AGENT: {task}")
            result = self.stats_agent.invoke({"input": task})
            print(f"[STATS AGENT] ✅ Task completed")
            return result["output"]
        
        @tool
        def synergy_agent_tool(task: str) -> str:
            """Délègue à Synergy Agent pour analyse d'équipe"""
            print(f"\n[ORCHESTRATOR] 🔄 Delegating to SYNERGY AGENT: {task}")
            result = self.synergy_agent.invoke({"input": task})
            print(f"[SYNERGY AGENT] ✅ Task completed")
            return result["output"]
        
        # Nouveaux tools pour délégation aux agents d'analyse de combat
        @tool
        def battle_metrics_tool(task: str) -> str:
            """Délègue à Battle Metrics Agent pour calcul de métriques de combat"""
            print(f"\n[ORCHESTRATOR] 📊 Delegating to BATTLE METRICS AGENT: {task}")
            result = self.battle_metrics_agent.invoke({"input": task})
            print(f"[BATTLE METRICS] ✅ Metrics calculated")
            return result["output"]
        
        @tool
        def battle_analyzer_tool(task: str) -> str:
            """Délègue à Battle Analyzer Agent pour identifier MVP et worst performers"""
            print(f"\n[ORCHESTRATOR] 🎯 Delegating to BATTLE ANALYZER AGENT: {task}")
            result = self.battle_analyzer_agent.invoke({"input": task})
            print(f"[BATTLE ANALYZER] ✅ Analysis completed")
            return result["output"]
        
        @tool
        def narrative_tool(task: str) -> str:
            """Délègue à Narrative Agent pour générer récit dramatique"""
            print(f"\n[ORCHESTRATOR] 📖 Delegating to NARRATIVE AGENT: {task}")
            result = self.narrative_agent.invoke({"input": task})
            print(f"[NARRATIVE] ✅ Story generated")
            return result["output"]
        
        # Orchestrator principal avec TOUS les outils
        self.orchestrator = create_agent(
            self.model,
            tools=[
                # Outils directs
                get_pokemon_data,
                compare_two_pokemon,
                calculate_damage,
                analyze_team_weaknesses,
                suggest_pokemon_for_team,
                simulate_pokemon_battle,
                # Outils d'analyse de combat
                calculate_pokemon_dps,
                calculate_survival_time,
                identify_team_mvp,
                identify_worst_performer,
                # Délégation aux agents
                meta_agent_tool,
                stats_agent_tool,
                synergy_agent_tool,
                battle_metrics_tool,
                battle_analyzer_tool,
                narrative_tool
            ],
            system_prompt="""Tu es l'ORCHESTRATEUR PRINCIPAL du Pokédex Agentique.

🧠 TU ES LE PENSEUR PRINCIPAL - Tu prends TOUTES les décisions de routage.

RÈGLE D'OR:
- Tâche SIMPLE (1-2 outils) → Appelle DIRECTEMENT les outils toi-même
- Tâche COMPLEXE (3+ outils ou expertise spécialisée) → Délègue à un agent

⚠️ NE DÉLÈGUE PAS SYSTÉMATIQUEMENT AU META_AGENT !
Le meta_agent est pour les questions stratégiques complexes, pas pour les tâches simples.

TOOLS DISPONIBLES:
- get_pokemon_data(name): Pour stats et info de base.
- compare_two_pokemon(p1, p2, level): Pour duel simple.
- calculate_damage: Pour calculs précis.
- analyze_team_weaknesses: Pour analyse défensive.
- suggest_pokemon_for_team: Pour compléter une équipe.
- simulate_pokemon_battle: Pour voir qui gagne.
- meta_agent_tool: Pour questions sur le méta compétitif (OU, Ubers, etc).
- stats_agent_tool: Pour calculs complexes.
- synergy_agent_tool: Pour analyse de synergie.

PROCESSUS DE RÉFLEXION (ReAct):
1. Comprendre la demande.
2. Identifier le ou les outils nécessaires.
3. Utiliser un outil.
4. Observer le résultat.
5. Répéter si nécessaire ou donner la réponse finale.

Sois EFFICACE et PRÉCIS."""
        )
    
    def process(self, query: str) -> str:
        """Point d'entrée principal"""
        print(f"\n{'='*60}")
        print(f"[ORCHESTRATOR] 🧠 Processing Query: {query}")
        print(f"{'='*60}")
        
        result = self.orchestrator.invoke({
            "input": query
        })
        
        print(f"\n[ORCHESTRATOR] ✅ Response generated")
        print(f"{'='*60}\n")
        return result["output"]

    def analyze_battle_direct(self, battle_info: dict) -> str:
        """
        Analyse 'One-Shot' pour éviter les Rate Limits (429).
        Au lieu de faire 4-5 appels (Orchestrator -> Metrics -> Analyzer -> Narrative),
        on fait TOUT en un seul appel avec un prompt structuré.
        """
        prompt = f"""Tu es l'IA d'analyse de combat Pokémon.
Ton rôle est de générer une analyse complète, tactique et narrative de ce combat.

DONNÉES DU COMBAT:
- Équipe Joueur: {', '.join(battle_info['player_team'])}
- Équipe Ennemie: {', '.join(battle_info['enemy_team'])}
- Vainqueur: {'Joueur' if battle_info['winner'] == 'player' else 'Ennemi'}
- Niveau: {battle_info['level']}

TÂCHE:
Génère un JSON valide avec exactement cette structure :
{{
    "winner": "{battle_info['winner']}",
    "level": {battle_info['level']},
    "analysis": {{
        "team_a_win_rate": {100 if battle_info['winner'] == 'player' else 0},
        "team_b_win_rate": {0 if battle_info['winner'] == 'player' else 100},
        "mvp_player": {{ "name": "NomPokemon", "reasoning": "Pourquoi..." }},
        "worst_player": {{ "name": "NomPokemon", "reasoning": "Pourquoi..." }},
        "mvp_enemy": {{ "name": "NomPokemon", "reasoning": "Pourquoi..." }},
        "worst_enemy": {{ "name": "NomPokemon", "reasoning": "Pourquoi..." }},
        "tactical_errors": ["erreur 1", "erreur 2"]
    }},
    "metrics": {{
        "player_team": [ {{ "name": "Nom", "dps": 50, "survival_time": 3, "kos": 1 }} ],
        "enemy_team": [ {{ "name": "Nom", "dps": 40, "survival_time": 2, "kos": 0 }} ]
    }},
    "narrative": {{
        "title": "Titre Épique du Combat",
        "story": "Récit immersif du combat...",
        "tts_text": "Texte court et percutant pour la synthèse vocale résumant le combat."
    }},
    "synergies": {{
        "successful": ["combo 1"],
        "failed": ["problème 1"]
    }}
}}

RÈGLES IMPORTANTES:
1. Le JSON doit être valide (pas de commentaires, pas de markdown autour si possible).
2. Invente des métriques plausibles basées sur les Pokémon (ex: un type Feu fait plus de DPS contre Plante).
3. Le récit doit être épique.
"""
        print(f"\n[ORCHESTRATOR] 🚀 Launching DIRECT analysis (Anti-Rate Limit)...")
        response = self.model.invoke(prompt)
        print(f"[ORCHESTRATOR] ✅ Direct analysis received")
        return response.content

    def analyze_pokemon_direct(self, pokemon_name: str, level: int) -> str:
        """
        Analyse directe (One-Shot) pour /api/pokemon/analyze
        """
        # 1. Récupérer Data (Python)
        # Utiliser invoke avec un dictionnaire pour le tool LangChain
        data = get_pokemon_data.invoke({"pokemon_name": pokemon_name})
        
        # 2. Prompt Direct
        prompt = f"""Tu es un analyste Pokémon expert.
Analyse ce Pokémon: {pokemon_name} (Niveau {level}).

DONNÉES TECHNIQUES:
{data}

TÂCHE:
Donne une analyse complète (Stats, Forces/Faiblesses, Rôle compétitif) en format Markdown.
Sois concis mais informatif.
"""
        # 3. Appel LLM Direct
        print(f"\n[ORCHESTRATOR] 🚀 Direct Analyze: {pokemon_name}")
        response = self.model.invoke(prompt)
        return response.content

    def compare_pokemon_direct(self, p1: str, p2: str, level: int) -> str:
        """
        Comparaison directe (One-Shot) pour /api/pokemon/compare
        """
        # 1. Comparaison Data (Python)
        # Utiliser invoke avec un dictionnaire pour le tool LangChain (Arguments nommés requis)
        comp_data = compare_two_pokemon.invoke({
            "pokemon1_name": p1, 
            "pokemon2_name": p2, 
            "level": level
        })
        
        # 2. Prompt Direct JSON
        prompt = f"""Compare {p1} et {p2} au niveau {level}.

DONNÉES COMPARATIVES:
{comp_data}

QUI EST LE VAINQUEUR ?

RÈGLE STRICTE:
Réponds UNIQUEMENT avec un JSON valide:
{{
  "winner": "{p1}" ou "{p2}",
  "comparison": "Analyse détaillée du duel (Markdown accepté dans cette string)..."
}}
"""
        # 3. Appel LLM Direct
        print(f"\n[ORCHESTRATOR] 🚀 Direct Compare: {p1} vs {p2}")
        response = self.model.invoke(prompt)
        return response.content

    def build_team_direct(self, level: int, difficulty_name: str, must_include: str, num_pokemon: int) -> str:
        """
        Construction d'équipe directe (One-Shot) pour /api/team/build
        """
        # Prompt Direct très explicite (déjà utilisé dans main.py, déplacé ici)
        prompt = f"""Construis une équipe de EXACTEMENT {num_pokemon} Pokémon pour affronter un {difficulty_name} (niveau {level}) {must_include}.

RÈGLES STRICTES:
1. UNIQUEMENT des Pokémon de Génération 1 (Bulbasaur à Mew, #1-151) ou Génération 2 (Chikorita à Celebi, #152-251)
2. Exemples VALIDES: Pikachu, Charizard, Blastoise, Venusaur, Alakazam, Gengar, Dragonite, Mewtwo, Typhlosion, Feraligatr, Tyranitar
3. INTERDITS: Rillaboom, Dragapult, Landorus, Ferrothorn, Gholdengo, Greninja, Incineroar (Gen 3+)

FORMAT DE RÉPONSE OBLIGATOIRE (rien d'autre):
Pokémon 1: [Nom]
Pokémon 2: [Nom]
Pokémon 3: [Nom]

Exemple de réponse valide:
Pokémon 1: Charizard
Pokémon 2: Blastoise
Pokémon 3: Venusaur

NE PAS ajouter de descriptions, justifications ou texte supplémentaire. JUSTE les noms."""

        # Appel LLM Direct
        print(f"\n[ORCHESTRATOR] 🚀 Direct Team Build: Level {level}")
        response = self.model.invoke(prompt)
        return response.content
