"""
Test de l'orchestrateur amélioré
"""

import requests
import json

API_BASE = "http://localhost:8000"

def test_simple_comparison():
    """Test que l'orchestrateur utilise directement compare_two_pokemon"""
    print("\n" + "="*60)
    print("TEST 1: Comparaison simple (devrait utiliser l'outil direct)")
    print("="*60)
    
    response = requests.post(
        f"{API_BASE}/api/pokemon/compare",
        json={
            "pokemon1": "pikachu",
            "pokemon2": "raichu",
            "level": 50
        }
    )
    
    if response.ok:
        result = response.json()
        print("✅ Résultat reçu:")
        print(json.dumps(result, indent=2))
    else:
        print(f"❌ Erreur: {response.status_code}")
        print(response.text)

def test_battle_analysis():
    """Test de l'analyse de combat (devrait coordonner plusieurs agents)"""
    print("\n" + "="*60)
    print("TEST 2: Analyse de combat (devrait coordonner 3 agents)")
    print("="*60)
    
    response = requests.post(
        f"{API_BASE}/api/battle/analyze",
        json={
            "player_team": ["pikachu", "charizard", "blastoise"],
            "enemy_team": ["bulbasaur", "squirtle", "charmander"],
            "winner": "player",
            "level": 50
        }
    )
    
    if response.ok:
        result = response.json()
        print("✅ Résultat reçu:")
        print(json.dumps(result, indent=2)[:500] + "...")
    else:
        print(f"❌ Erreur: {response.status_code}")
        print(response.text)

if __name__ == "__main__":
    print("🧪 Tests de l'orchestrateur amélioré\n")
    
    try:
        test_simple_comparison()
        test_battle_analysis()
        
        print("\n" + "="*60)
        print("✅ Tests terminés ! Vérifiez les logs du backend pour voir")
        print("   si l'orchestrateur utilise bien les outils directement")
        print("   au lieu de toujours déléguer au meta_agent.")
        print("="*60)
    except Exception as e:
        print(f"\n❌ Erreur: {e}")
