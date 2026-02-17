"""
API FastAPI principale
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
from dotenv import load_dotenv

from orchestrator import OrchestratorEngine

load_dotenv()

app = FastAPI(title="Pokédex Agent API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:3000").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Orchestrator UNIQUE
# NOTE: We initialize it lazily or check for API key to avoid crash if env is missing
try:
    api_key = os.getenv("MISTRAL_API_KEY")
    if not api_key:
        print("WARNING: MISTRAL_API_KEY not found in .env")
        orchestrator = None
    else:
        orchestrator = OrchestratorEngine(api_key)
        print("[OK] Orchestrator initialized with ALL agents (meta, stats, synergy, battle_metrics, battle_analyzer, narrative)")
except Exception as e:
    print(f"Error initializing Orchestrator: {e}")
    orchestrator = None


# ============================================
# MODELS
# ============================================

class AnalyzeRequest(BaseModel):
    pokemon_name: str
    level: int = 50


class CompareRequest(BaseModel):
    pokemon1: str
    pokemon2: str
    level: int = 50


class TeamBuildRequest(BaseModel):
    level: int
    must_include: Optional[List[str]] = []
    num_pokemon: int = 6


class BattleRequest(BaseModel):
    team_a: List[str]
    team_b: List[str]
    level: int


class OptimizeRequest(BaseModel):
    current_team: List[str]
    battle_result: dict
    level: int


class BattleAnalyzeRequest(BaseModel):
    player_team: List[str]
    enemy_team: List[str]
    winner: str  # "player" or "enemy"
    level: int


# ============================================
# ENDPOINTS
# ============================================

@app.get("/")
def root():
    return {"message": "Pokédex Agent API", "status": "running"}


@app.post("/api/pokemon/analyze")
async def analyze_pokemon(req: AnalyzeRequest):
    """Analyse un Pokémon (Direct One-Shot)"""
    if not orchestrator:
         raise HTTPException(503, "Orchestrator not initialized (Missing API Key)")
    try:
        # Utilisation de la méthode DIRECTE pour éviter les Rate Limits
        result = orchestrator.analyze_pokemon_direct(req.pokemon_name, req.level)
        return {"pokemon": req.pokemon_name, "level": req.level, "analysis": result}
    except Exception as e:
        import traceback
        error_msg = traceback.format_exc()
        print(error_msg)
        with open("error_log.txt", "w") as f:
            f.write(str(error_msg))
        raise HTTPException(500, str(e))


@app.post("/api/pokemon/compare")
async def compare_pokemon(req: CompareRequest):
    """Compare deux Pokémon (Direct One-Shot)"""
    if not orchestrator:
         raise HTTPException(503, "Orchestrator not initialized (Missing API Key)")
    try:
        # Utilisation de la méthode DIRECTE pour éviter les Rate Limits
        result_text = orchestrator.compare_pokemon_direct(req.pokemon1, req.pokemon2, req.level)
        
        # Parse JSON from result_text
        import json
        import re
        
        try:
            clean_text = result_text
            if "```json" in clean_text:
                clean_text = clean_text.split("```json")[1].split("```")[0].strip()
            elif "```" in clean_text:
                clean_text = clean_text.split("```")[1].split("```")[0].strip()
            
            parsed = json.loads(clean_text)
            winner = parsed.get("winner", "Inconnu")
            comparison_text = parsed.get("comparison", result_text)
        except:
             # Fallback if specific formatting failed
             winner = "Inconnu"
             comparison_text = result_text

        return {
            "pokemon1": req.pokemon1, 
            "pokemon2": req.pokemon2, 
            "winner": winner,
            "comparison": comparison_text
        }
    except Exception as e:
        raise HTTPException(500, str(e))


@app.post("/api/team/build")
async def build_team(req: TeamBuildRequest):
    """Construit une équipe"""
    if not orchestrator:
         raise HTTPException(503, "Orchestrator not initialized (Missing API Key)")
    try:
        # Map level_id (1-5) to actual Pokemon level
        level_mapping = {1: 5, 2: 25, 3: 45, 4: 65, 5: 85}
        difficulty_names = {
            1: "Dresseur Débutant",
            2: "Dresseur Expert", 
            3: "Champion",
            4: "Maître Pokémon",
            5: "Boss Légendaire"
        }
        
        # req.level is now level_id (1-5)
        level_id = req.level
        actual_level = level_mapping.get(level_id, 50)
        difficulty_name = difficulty_names.get(level_id, "Normal")
        
        must = f"incluant {', '.join(req.must_include)}" if req.must_include else ""
        
        must = f"incluant {', '.join(req.must_include)}" if req.must_include else ""
        
        # Utilisation de la méthode DIRECTE One-Shot pour éviter les Rate Limits
        # et les erreurs de parsing du ReAct agent
        result = orchestrator.build_team_direct(
            level=actual_level,
            difficulty_name=difficulty_name,
            must_include=must,
            num_pokemon=req.num_pokemon
        )
        return {"level": actual_level, "team": result}
    except Exception as e:
        raise HTTPException(500, str(e))


@app.post("/api/battle/simulate")
async def simulate_battle(req: BattleRequest):
    """Simule une bataille"""
    if not orchestrator:
         raise HTTPException(503, "Orchestrator not initialized (Missing API Key)")
    try:
        query = f"Simule une bataille niveau {req.level} entre équipe A ({', '.join(req.team_a)}) et équipe B ({', '.join(req.team_b)}). Donne vainqueur, MVP de chaque équipe, et stats."
        result = orchestrator.process(query)
        return {"battle_result": result}
    except Exception as e:
        raise HTTPException(500, str(e))


@app.post("/api/team/optimize")
async def optimize_team(req: OptimizeRequest):
    """Optimise équipe après défaite"""
    if not orchestrator:
         raise HTTPException(503, "Orchestrator not initialized (Missing API Key)")
    try:
        query = f"Mon équipe ({', '.join(req.current_team)}) a perdu avec {req.battle_result.get('team_a_win_rate', 0)}% win rate. Niveau {req.level}. Suggère optimisations ou évolutions avec raisons."
        result = orchestrator.process(query)
        return {"optimization": result}
    except Exception as e:
        raise HTTPException(500, str(e))


@app.post("/api/battle/analyze")
async def analyze_battle(req: BattleAnalyzeRequest):
    """Analyse multi-agents d'un combat terminé via l'orchestrateur UNIQUE"""
    if not orchestrator:
         raise HTTPException(503, "Orchestrator not initialized (Missing API Key)")
    try:
        print(f"\n🎮 Analyse du combat: {req.player_team} vs {req.enemy_team}")
        print(f"Gagnant: {req.winner}, Niveau: {req.level}\n")
        
        
        # [MODIFICATION] Utilisation de l'analyse DIRECTE pour éviter les Rate Limits (429)
        # Au lieu de orchestrator.process(query) qui déclenche 4+ appels API
        battle_info = {
            "player_team": req.player_team,
            "enemy_team": req.enemy_team,
            "winner": req.winner,
            "level": req.level
        }
        
        result_text = orchestrator.analyze_battle_direct(battle_info)
        
        # Parser le résultat (l'orchestrateur devrait retourner du JSON)
        # Nettoyage et parsing du JSON
        import json
        import re
        
        # 1. Enlever les blocs markdown
        clean_text = result_text
        if "```json" in clean_text:
            clean_text = clean_text.split("```json")[1].split("```")[0].strip()
        elif "```" in clean_text:
            clean_text = clean_text.split("```")[1].split("```")[0].strip()
            
        # 2. Essayer de parser directement
        try:
            result = json.loads(clean_text)
        except:
            # 3. Essayer de nettoyer les caractères de contrôle (newlines dans les chaînes)
            # Cette regex cherche les newlines qui ne sont pas structurels
            try:
                # Chercher le bloc JSON via regex
                json_match = re.search(r'\{.*\}', clean_text, re.DOTALL)
                if json_match:
                    json_str = json_match.group()
                    # Remplacer les newlines réels par \n pour le parsing, sauf si c'est du formattage
                    # Une approche simple : utiliser strict=False
                    result = json.loads(json_str, strict=False)
                else:
                    raise ValueError("No JSON found")
            except:
                print(f"❌ JSON Parsing failed. Raw text: {result_text[:200]}...")
                # Fallback: créer une structure basique
                result = {
                    "winner": req.winner,
                    "level": req.level,
                    "analysis": {
                        "team_a_win_rate": 100 if req.winner == "player" else 0,
                        "team_b_win_rate": 0 if req.winner == "player" else 100
                    },
                    "narrative": {
                        "title": "Combat Pokémon",
                        "story": result_text,
                        "tts_text": result_text
                    }
                }
        
        print("\n✅ Analyse terminée avec succès!\n")
        return result
    except Exception as e:
        import traceback
        error_msg = traceback.format_exc()
        print(f"❌ Erreur CRITIQUE lors de l'analyse: {error_msg}")
        
        # Log to file for debugging
        with open("error_log.txt", "a", encoding="utf-8") as f:
            f.write(f"\n--- ERROR {req.winner} vs {req.level} ---\n")
            f.write(error_msg)
            try:
                f.write(f"\nRAW TEXT WAS: {result_text}\n")
            except:
                f.write("\nRAW TEXT WAS: (Not available)\n")
        
        # Fallback ULTIME pour éviter le 500
        return {
            "winner": req.winner,
            "level": req.level,
            "analysis": {
                "team_a_win_rate": 100 if req.winner == "player" else 0,
                "team_b_win_rate": 0 if req.winner == "player" else 100,
                "mvp_player": {
                    "name": req.player_team[0] if req.player_team else "N/A",
                    "reasoning": "Leader de l'équipe (Mode Secours)",
                    "dps": 0,
                    "kos": 0
                },
                "mvp_enemy": {
                    "name": req.enemy_team[0] if req.enemy_team else "N/A",
                    "reasoning": "Leader adverse (Mode Secours)",
                    "dps": 0,
                    "kos": 0
                },
                "worst_player": {
                    "name": req.player_team[-1] if req.player_team else "N/A",
                    "reasoning": "Dernier membre (Mode Secours)",
                    "death_rate": 0
                },
                "worst_enemy": {
                    "name": req.enemy_team[-1] if req.enemy_team else "N/A",
                    "reasoning": "Dernier membre (Mode Secours)",
                    "death_rate": 0
                }
            },
            "narrative": {
                "title": "Combat Pokémon (Mode Secours)",
                "story": "Une erreur est survenue lors de l'analyse détaillée. Le système a basculé en mode secours pour vous permettre de voir le résultat.",
                "tts_text": "Désolé, l'analyse détaillée n'est pas disponible pour le moment, mais votre victoire est bien enregistrée !"
            }
        }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", 8000
    )))
