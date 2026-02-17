import sys
print("Starting debug script...", flush=True)

try:
    print("Importing langchain_mistralai...", flush=True)
    from langchain_mistralai.chat_models import ChatMistralAI
    print("Imported langchain_mistralai", flush=True)

    print("Importing agent_factory...", flush=True) 
    from agent_factory import create_agent
    print("Imported agent_factory", flush=True)

    print("Importing specialized agents...", flush=True)
    from agents.meta_agent import create_meta_agent
    print("Imported meta_agent", flush=True)
    from agents.stats_agent import create_stats_agent
    print("Imported stats_agent", flush=True)
    from agents.synergy_agent import create_synergy_agent
    print("Imported synergy_agent", flush=True)
    from agents.battle_metrics_agent import create_battle_metrics_agent
    print("Imported battle_metrics_agent", flush=True)
    from agents.battle_analyzer_agent import create_battle_analyzer_agent
    print("Imported battle_analyzer_agent", flush=True)
    from agents.narrative_agent import create_narrative_agent
    print("Imported narrative_agent", flush=True)

    print("Importing tools...", flush=True)
    from tools.combat_tools import get_pokemon_data
    print("Imported combat_tools", flush=True)
    from tools.battle_analysis_tools import calculate_pokemon_dps
    print("Imported battle_analysis_tools", flush=True)

    print("Importing orchestrator...", flush=True)
    from orchestrator import OrchestratorEngine
    print("Imported orchestrator", flush=True)

    print("Initializing OrchestratorEngine...", flush=True)
    import os
    api_key = os.getenv("MISTRAL_API_KEY")
    if not api_key:
        print("MISTRAL_API_KEY missing!", flush=True)
    else:
        orch = OrchestratorEngine(api_key)
        print("OrchestratorEngine initialized successfully!", flush=True)

except Exception as e:
    import traceback
    traceback.print_exc()
    print(f"Error: {e}", flush=True)
