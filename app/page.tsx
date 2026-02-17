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

interface PokemonApiResponse {
  name: string;
  sprites: {
    front_default: string;
  };
  types: Array<{
    type: {
      name: string;
    };
  }>;
  stats: Array<{
    base_stat: number;
    stat: {
      name: string;
    };
  }>;
}

async function fetchPokemonDetails(url: string): Promise<Pokemon | null> {
  try {
    const res = await fetch(url);
    const data: PokemonApiResponse = await res.json();

    const stats = data.stats.reduce(
      (acc, stat) => {
        acc[stat.stat.name] = stat.base_stat;
        return acc;
      },
      {} as Record<string, number>
    );

    return {
      id: parseInt(url.split("/").filter(Boolean).pop() || "0"),
      name: data.name,
      sprite: data.sprites.front_default,
      types: data.types.map((t) => t.type.name),
      hp: stats.hp || 100,
      maxHp: stats.hp || 100,
      attack: stats.attack || 50,
      defense: stats.defense || 50
    };
  } catch {
    return null;
  }
}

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
  const [allPokemon, setAllPokemon] = useState<Pokemon[]>([]);
  const [selectedPokemon, setSelectedPokemon] = useState<Pokemon[]>([]);
  const [enemyTeam, setEnemyTeam] = useState<Pokemon[]>([]);
  const [playerWon, setPlayerWon] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [levelProgress, setLevelProgress] = useState<number>(1);
  const [selectedLevel, setSelectedLevel] = useState<number | null>(1);
  const [unlockedNextLevel, setUnlockedNextLevel] = useState<number | null>(
    null
  );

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
        // We only need the first 3 for selection if they exist
        const initialTeamNames = teamList.slice(0, 3).map((p: any) => p.name);
        
        // We need to fetch details for these specifically if they aren't in the first 20
        // To simplify, let's just mark them for selection once allPokemon is loaded
        // Or fetch them now.
        const fetchTeamDetails = async () => {
            const promises = teamList.map((p: any) => fetchPokemonDetails(p.url));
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
    const isAlreadySelected = selectedPokemon.some((p) => p.id === pokemon.id);

    if (isAlreadySelected) {
      setSelectedPokemon(selectedPokemon.filter((p) => p.id !== pokemon.id));
    } else if (selectedPokemon.length < 3) {
      setSelectedPokemon([...selectedPokemon, pokemon]);
    }
  };

  const startBattleAtLevel = (levelId: number) => {
    // Ensure we have a player team
    if (selectedPokemon.length === 0) return;
    // Select 3 random Pokemon for enemy that aren't in player's team
    const availableForEnemy = allPokemon.filter(
      (p) => !selectedPokemon.some((sp) => sp.id === p.id)
    );
    const shuffled = [...availableForEnemy].sort(() => Math.random() - 0.5);
    const levelCfg = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    
    // Define base level per difficulty ID
    const baseLevels: Record<number, number> = { 1: 5, 2: 25, 3: 45, 4: 65, 5: 85 };
    const targetLevel = baseLevels[levelId] || 50;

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
    startBattleAtLevel(selectedLevel || 1);
  };

  const handleBattleEnd = (won: boolean) => {
    setPlayerWon(won);
    setGamePhase("result");
    // unlock next level when player wins
    if (won && selectedLevel) {
      const next = Math.min(LEVELS.length, selectedLevel + 1);
      // Always show the next level number on victory
      setUnlockedNextLevel(next);
      // Only update progress when it's a new unlock
      if (next > levelProgress) {
        setLevelProgress(next);
        if (typeof window !== "undefined")
          window.localStorage.setItem("levelProgress", String(next));
      }
    }
  };

  const handleReplay = () => {
    setUnlockedNextLevel(null);
    startBattleAtLevel(selectedLevel || 1);
  };

  const handleProceedToNextLevel = () => {
    if (!selectedLevel) return;
    const next = Math.min(LEVELS.length, (selectedLevel || 1) + 1);
    if (next > (selectedLevel || 1)) {
      setSelectedLevel(next);
      setUnlockedNextLevel(null);
      startBattleAtLevel(next);
    }
  };

  return (
    <main className="min-h-screen bg-[#020617] text-white selection:bg-blue-500/30">
      {/* Dynamic Background Effect */}
      <div className="fixed inset-0 pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600 rounded-full blur-[120px]" />
      </div>



      {gamePhase === "selection" && (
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
      )}
      {gamePhase === "selection" && (
        <>
          <LevelSelection
            levelProgress={levelProgress}
            selectedLevel={selectedLevel}
            onSelect={(id) => setSelectedLevel(id)}
          />

          <PokemonSelection
            allPokemon={allPokemon}
            selectedPokemon={selectedPokemon}
            onSelectPokemon={handleSelectPokemon}
            onStartBattle={handleStartBattle}
            isLoading={isLoading}
          />
        </>
      )}

      {gamePhase === "battle" && (
        <PokemonBattle
          playerTeam={selectedPokemon}
          enemyTeam={enemyTeam}
          onBattleEnd={handleBattleEnd}
          levelId={selectedLevel || 1}
        />
      )}

      {gamePhase === "result" && (
        <BattleResult
          playerWon={playerWon}
          onReplay={handleReplay}
          unlockedNextLevel={unlockedNextLevel}
          onProceedNext={handleProceedToNextLevel}
          nextLevelTitle={
            unlockedNextLevel
              ? LEVELS.find((l) => l.id === unlockedNextLevel)?.title || null
              : null
          }
          canProceedNext={
            selectedLevel !== null &&
            unlockedNextLevel !== null &&
            (unlockedNextLevel as number) > (selectedLevel as number)
          }
        />
      )}
    </main>
  );
}
