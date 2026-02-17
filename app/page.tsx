"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Pokemon, LEVELS } from "@/lib/pokemon-types";
import { PokemonSelection } from "@/components/pokemon-selection";
import { PokemonBattle } from "@/components/pokemon-battle";
import { BattleResult } from "@/components/battle-result";
import LevelSelection from "@/components/level-selection";
import { audioManager } from "@/lib/audio-manager";

type GamePhase = "selection" | "battle" | "result";

import { fetchPokemonDetails } from "@/lib/pokemon-utils";

import { AgentPanel } from "@/components/agentic/AgentPanel";
import { PokemonAnalyzer } from "@/components/agentic/PokemonAnalyzer"; // [NEW]
import { PokemonComparator } from "@/components/agentic/PokemonComparator"; // [NEW]
import { TeamBuilder } from "@/components/agentic/TeamBuilder"; // [NEW]
import { BattleSummary } from "@/components/agentic/BattleSummary"; // [NEW]

export default function PokemonGame() {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  // Protect route
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  const [gamePhase, setGamePhase] = useState<GamePhase>("selection");
  const [lastBattleResult, setLastBattleResult] = useState<any>(null);
  const [agentPanelMode, setAgentPanelMode] = useState<string | null>(null);
  const [selectionMode, setSelectionMode] = useState<'team' | 'analysis' | 'compare' | 'team-build'>('team'); // [NEW]
  const [analyzingPokemon, setAnalyzingPokemon] = useState<Pokemon | null>(null); // [NEW]
  const [comparingPokemon, setComparingPokemon] = useState<Pokemon[]>([]); // [NEW]
  const [buildingTeamForLevel, setBuildingTeamForLevel] = useState<number | null>(null); // [NEW] For team building

  const [allPokemon, setAllPokemon] = useState<Pokemon[]>([]);
  const [selectedPokemon, setSelectedPokemon] = useState<Pokemon[]>([]);
  const [enemyTeam, setEnemyTeam] = useState<Pokemon[]>([]);
  const [playerWon, setPlayerWon] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [levelProgress, setLevelProgress] = useState<number>(1);
  const [selectedLevel, setSelectedLevel] = useState<number | null>(1);
  const [unlockedNextLevel, setUnlockedNextLevel] = useState<number | null>(null);
  const [showSummary, setShowSummary] = useState(false); 
  const [isSimulationMode, setIsSimulationMode] = useState(false);
  const [simulationWinner, setSimulationWinner] = useState<'player' | 'enemy' | undefined>(undefined);

  // Helper to get actual level number from ID
  const getLevelFromId = (id: number) => {
    const baseLevels: Record<number, number> = { 1: 5, 2: 25, 3: 45, 4: 65, 5: 85 };
    return baseLevels[id] || 50;
  };

  useEffect(() => {
    async function loadPokemon() {
      setIsLoading(true);
      try {
        const res = await fetch("https://pokeapi.co/api/v2/pokemon?limit=20");
        const data = await res.json();

        const pokemonPromises = data.results.map((p: { url: string }) =>
          fetchPokemonDetails(p.url)
        );

        const pokemon = (await Promise.all(pokemonPromises)).filter(
          Boolean
        ) as Pokemon[];
        setAllPokemon(pokemon);
      } catch (error) {
        console.error("Failed to load Pokemon:", error);
      }
      setIsLoading(false);
    }

    loadPokemon();

    // Load team
    const savedTeam = localStorage.getItem("my-pokemon-team");
    if (savedTeam) {
        const teamList = JSON.parse(savedTeam);
        const fetchTeamDetails = async () => {
            const promises = teamList.map((p: any) => fetchPokemonDetails(p.name || p.url));
            const details = (await Promise.all(promises)).filter(Boolean) as Pokemon[];
            setSelectedPokemon(details.slice(0, 3));
        };
        fetchTeamDetails();
    }

    const saved =
      typeof window !== "undefined"
        ? window.localStorage.getItem("levelProgress")
        : null;
    if (saved) {
      setLevelProgress(Number(saved));
    }
    // Unlock audio on first user interaction
    const unlockOnPointer = () => audioManager.unlock();
    if (typeof window !== "undefined") {
      window.addEventListener("pointerdown", unlockOnPointer, { once: true });
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("pointerdown", unlockOnPointer);
      }
    };
  }, []);

  const handleSelectPokemon = (pokemon: Pokemon) => {
    if (selectionMode === 'analysis') {
        // Handle analysis selection
        setAnalyzingPokemon(pokemon);
        setSelectionMode('team'); // Reset mode
        return;
    }

    if (selectionMode === 'compare') {
        const isAlreadySelected = comparingPokemon.some((p) => p.id === pokemon.id);
        if (isAlreadySelected) {
            setComparingPokemon(comparingPokemon.filter((p) => p.id !== pokemon.id));
        } else if (comparingPokemon.length < 2) {
            const newComparing = [...comparingPokemon, pokemon];
            setComparingPokemon(newComparing);
            // Auto-open comparison when 2 selected
            if (newComparing.length === 2) {
                // Keep mode as 'compare' so the modal stays open and background doesn't shift
                // setSelectionMode('team'); // REMOVED CAUSE OF FLICKER
            }
        }
        return;
    }

    const isAlreadySelected = selectedPokemon.some((p) => p.id === pokemon.id);

    if (isAlreadySelected) {
      setSelectedPokemon(selectedPokemon.filter((p) => p.id !== pokemon.id));
    } else if (selectedPokemon.length < 3) {
      setSelectedPokemon([...selectedPokemon, pokemon]);
    }
  };

  const startBattleAtLevel = (levelId: number) => {
    setAgentPanelMode(null);
    if (selectedPokemon.length === 0) return;
    
    // Select 3 random Pokemon for enemy that aren't in player's team
    const availableForEnemy = allPokemon.filter(
      (p) => !selectedPokemon.some((sp) => sp.id === p.id)
    );
    // If not enough pokemon, just pick from all
    const source = availableForEnemy.length >= 3 ? availableForEnemy : allPokemon;
    
    const shuffled = [...source].sort(() => Math.random() - 0.5);
    const levelCfg = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    const targetLevel = getLevelFromId(levelId);

    const enemy = shuffled.slice(0, 3).map((p) => ({
      ...p,
      level: targetLevel,
      maxHp: Math.max(1, Math.floor(p.maxHp * levelCfg.hpMultiplier)),
      hp: Math.max(1, Math.floor(p.maxHp * levelCfg.hpMultiplier)),
      attack: Math.max(1, Math.floor(p.attack * levelCfg.attackMultiplier)),
      defense: Math.max(1, Math.floor((p as any).defense || 50))
    }));
    setEnemyTeam(enemy);
    setGamePhase("battle");
  };

  const handleStartBattle = () => {
    setIsSimulationMode(false);
    setSimulationWinner(undefined);
    startBattleAtLevel(selectedLevel || 1);
  };

  const handleBattleEnd = (won: boolean, players?: Pokemon[], enemies?: Pokemon[]) => {
    setPlayerWon(won);
    setGamePhase("result");
    
    if (players && enemies) {
        setLastBattleResult({
            winner: won ? 'player' : 'enemy',
            playerTeam: players,
            enemyTeam: enemies,
            team_a_win_rate: won ? 100 : 0,
            team_b_win_rate: won ? 0 : 100,
            level: getLevelFromId(selectedLevel || 1) // Pass level to summary
        });
    }
    if (!isSimulationMode && won && selectedLevel) {
      const next = Math.min(LEVELS.length, selectedLevel + 1);
      setUnlockedNextLevel(next);
      if (next > levelProgress) {
        setLevelProgress(next);
        if (typeof window !== "undefined")
          window.localStorage.setItem("levelProgress", String(next));
      }
    }
  };

  const handleReplay = () => {
    setUnlockedNextLevel(null);
    setShowSummary(false); // Hide summary
    if (isSimulationMode) {
        setGamePhase("battle"); // Replay sim
    } else {
        startBattleAtLevel(selectedLevel || 1);
    }
  };

  const handleProceedToNextLevel = () => {
    setIsSimulationMode(false);
    if (!selectedLevel) return;
    const next = Math.min(LEVELS.length, (selectedLevel || 1) + 1);
    if (next > (selectedLevel || 1)) {
      setSelectedLevel(next);
      setUnlockedNextLevel(null);
      setShowSummary(false); // Hide summary
      startBattleAtLevel(next);
    }
  };

  const handleOptimize = () => {
    setGamePhase("selection");
    setAgentPanelMode("optimize");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplyTeam = (team: Pokemon[]) => {
    setSelectedPokemon(team);
    audioManager.play("menu_confirm", { volume: 0.5 });
    setAgentPanelMode(null);
  };

  const handleAnalyzeClick = () => {
    setSelectionMode('analysis');
    setAgentPanelMode(null);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  const handleCompareClick = () => {
    setSelectionMode('compare');
    setComparingPokemon([]);
    setAgentPanelMode(null);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  const handleTeamBuildClick = () => {
    setSelectionMode('team-build');
    setBuildingTeamForLevel(null);
    setAgentPanelMode(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="min-h-screen bg-[#020617] text-white selection:bg-blue-500/30">
      {/* Dynamic Background Effect */}
      <div className="fixed inset-0 pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600 rounded-full blur-[120px]" />
      </div>

      {analyzingPokemon && (
        <div className="relative z-50">
            <PokemonAnalyzer 
                defaultLevel={getLevelFromId(selectedLevel || 1)}
                allPokemon={allPokemon}
                initialPokemon={analyzingPokemon.name}
                onClose={() => setAnalyzingPokemon(null)}
            />
        </div>
      )}

      {comparingPokemon.length === 2 && (
        <div className="relative z-50">
            <PokemonComparator 
                defaultLevel={getLevelFromId(selectedLevel || 1)}
                allPokemon={allPokemon}
                initialPokemon1={comparingPokemon[0].name}
                initialPokemon2={comparingPokemon[1].name}
                onClose={() => {
                  setComparingPokemon([]);
                  setSelectionMode('team'); // [NEW] Manually close
                }}
                onDuelSimulated={async (result) => {
                    setIsLoading(true);
                    try {
                        const p1Name = result.playerTeam[0].name;
                        const p2Name = result.enemyTeam[0].name;
                        
                        const p1Base = allPokemon.find(p => p.name.toLowerCase() === p1Name.toLowerCase());
                        const p2Base = allPokemon.find(p => p.name.toLowerCase() === p2Name.toLowerCase());
                        
                        let p1: Pokemon | null | undefined = p1Base;
                        let p2: Pokemon | null | undefined = p2Base;
                        
                        if (!p1) p1 = await fetchPokemonDetails(`https://pokeapi.co/api/v2/pokemon/${p1Name.toLowerCase()}`);
                        if (!p2) p2 = await fetchPokemonDetails(`https://pokeapi.co/api/v2/pokemon/${p2Name.toLowerCase()}`);
                        
                        if (p1 && p2) {
                            const level = result.level || 50;
                            
                            const scale = (p: Pokemon) => ({
                                ...p,
                                level: level,
                                maxHp: Math.floor(p.maxHp * (level/50)),
                                hp: Math.floor(p.maxHp * (level/50)),
                                attack: Math.floor(p.attack * (level/50)),
                                defense: Math.floor((p as any).defense || 50)
                            });
                            
                            // Clear comparison state FIRST to close modal
                            setComparingPokemon([]);
                            setSelectionMode('team');
                            
                            // Then set battle state
                            setSelectedPokemon([scale(p1)]);
                            setEnemyTeam([scale(p2)]);
                            setIsSimulationMode(true);
                            setSimulationWinner(result.winner);
                            
                            // Delay battle start to ensure modal closes
                            setTimeout(() => {
                                setGamePhase("battle");
                            }, 100);
                        }
                    } catch (e) {
                        console.error(e);
                    } finally {
                        setIsLoading(false);
                    }
                }}
            />
        </div>
      )}
      
      {buildingTeamForLevel !== null && (
        <div className="relative z-50">
            <TeamBuilder 
                defaultLevel={getLevelFromId(buildingTeamForLevel)}
                allPokemon={allPokemon}
                levelProgress={levelProgress}
                onApplyTeam={(team) => {
                    handleApplyTeam(team);
                    setBuildingTeamForLevel(null);
                    setSelectionMode('team');
                }}
                onClose={() => {
                    setBuildingTeamForLevel(null);
                    setSelectionMode('team');
                }}
            />
        </div>
      )}

      {showSummary && lastBattleResult && (
        <div className="relative z-50">
            <BattleSummary 
                result={lastBattleResult} 
                onClose={() => setShowSummary(false)} 
            />
        </div>
      )}

      {gamePhase === "selection" && (
        <>
            <div className="max-w-6xl mx-auto pt-8 px-4 relative z-10">
              <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6 bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-2xl shadow-2xl">
                <div>
                  <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
                    Pokémon Battle Arena
                  </h1>
                  <p className="text-slate-400 mt-1 font-medium">Préparez votre équipe pour le combat ultime</p>
                </div>
                
                <div className="flex items-center gap-3 bg-black/20 p-2 rounded-full border border-white/5">
                  <Link
                    href="/pokedex"
                    className="px-5 py-2.5 rounded-full hover:bg-white/10 text-white font-semibold transition-all active:scale-95 flex items-center gap-2"
                  >
                    <span className="text-xl">📖</span> Pokédex
                  </Link>
                  <Link
                    href="/team-builder"
                    className="px-5 py-2.5 rounded-full hover:bg-white/10 text-white font-semibold transition-all active:scale-95 flex items-center gap-2"
                  >
                    <span className="text-xl">🛠️</span> Équipe
                  </Link>
                  <Link
                    href="/pokemon-battle"
                    className="px-6 py-2.5 rounded-full bg-gradient-to-r from-red-600 to-orange-600 text-white font-bold shadow-[0_0_20px_rgba(239,68,68,0.3)] hover:shadow-[0_0_30px_rgba(239,68,68,0.5)] transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2"
                  >
                    <span className="text-xl">⚔️</span> Combat
                  </Link>
                </div>
              </div>
            </div>

          <LevelSelection
            levelProgress={levelProgress}
            selectedLevel={selectionMode === 'team-build' ? buildingTeamForLevel : selectedLevel}
            onSelect={(id) => {
                if (selectionMode === 'team-build') {
                    setBuildingTeamForLevel(id);
                } else {
                    setSelectedLevel(id);
                }
            }}
          />

          <div className="max-w-6xl mx-auto px-4">
            {selectionMode === 'analysis' ? (
                <div className="bg-blue-600/20 border border-blue-500/50 p-6 rounded-2xl text-center my-8 animate-pulse">
                    <h3 className="text-2xl font-bold text-blue-100">Mode Analyse</h3>
                    <p className="text-blue-200">Sélectionnez un Pokémon dans la liste ci-dessous pour l'analyser.</p>
                    <button 
                        onClick={() => setSelectionMode('team')}
                        className="mt-4 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm"
                    >
                        Annuler
                    </button>
                </div>
            ) : selectionMode === 'compare' ? (
                <div className="bg-purple-600/20 border border-purple-500/50 p-6 rounded-2xl text-center my-8 animate-pulse">
                    <h3 className="text-2xl font-bold text-purple-100">Mode Comparaison</h3>
                    <p className="text-purple-200">Sélectionnez 2 Pokémon dans la liste ci-dessous pour les comparer. ({comparingPokemon.length}/2)</p>
                    <button 
                        onClick={() => { setSelectionMode('team'); setComparingPokemon([]); }}
                        className="mt-4 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm"
                    >
                        Annuler
                    </button>
                </div>
            ) : selectionMode === 'team-build' ? (
                <div className="bg-emerald-600/20 border border-emerald-500/50 p-6 rounded-2xl text-center my-8 animate-pulse">
                    <h3 className="text-2xl font-bold text-emerald-100">Mode Team Builder</h3>
                    <p className="text-emerald-200">Sélectionnez un niveau de difficulté ci-dessus pour construire une équipe.</p>
                    <button 
                        onClick={() => setSelectionMode('team')}
                        className="mt-4 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm"
                    >
                        Annuler
                    </button>
                </div>
            ) : (
                <AgentPanel 
                    currentBattleLevel={getLevelFromId(selectedLevel || 1)}
                    lastBattleResult={lastBattleResult}
                    allPokemon={allPokemon}
                    playerTeam={selectedPokemon}
                    levelProgress={levelProgress}
                    onLevelChange={() => {}} 
                    onApplyTeam={handleApplyTeam}
                    initialView={agentPanelMode}
                    onAnalyzeClick={handleAnalyzeClick}
                    onCompareClick={handleCompareClick}
                    onTeamBuildClick={handleTeamBuildClick}
                />
            )}
          </div>

          <PokemonSelection
            allPokemon={allPokemon}
            selectedPokemon={selectionMode === 'compare' ? comparingPokemon : selectedPokemon}
            onSelectPokemon={handleSelectPokemon}
            onStartBattle={handleStartBattle}
            isLoading={isLoading}
            mode={selectionMode}
          />
        </>
      )}

      {gamePhase === "battle" && (
        <PokemonBattle
          playerTeam={selectedPokemon}
          enemyTeam={enemyTeam}
          onBattleEnd={handleBattleEnd}
          levelId={selectedLevel || 1}
          isAutoBattle={isSimulationMode}
          forcedWinner={isSimulationMode ? simulationWinner : undefined}
        />
      )}

      {gamePhase === "result" && (
        <BattleResult
          playerWon={playerWon}
          onReplay={handleReplay}
          unlockedNextLevel={unlockedNextLevel}
          onProceedNext={handleProceedToNextLevel}
          onOptimize={handleOptimize}
          onSummary={() => setShowSummary(true)} 
          nextLevelTitle={
            unlockedNextLevel
              ? LEVELS.find((l) => l.id === unlockedNextLevel)?.title || null
              : null
          }
          canProceedNext={
            !isSimulationMode &&
            selectedLevel !== null &&
            unlockedNextLevel !== null &&
            (unlockedNextLevel as number) > (selectedLevel as number)
          }
          isSimulation={isSimulationMode} // [NEW]
        />
      )}
    </main>
  );
}
