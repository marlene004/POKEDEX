"use client";

import { useState, useEffect, useRef } from "react";
import React from "react";
import {
  Pokemon,
  Attack,
  ATTACKS,
  TYPE_COLORS,
  TYPE_BADGE_COLORS,
  calculateDamage,
  LEVELS,
  getTypeEffectiveness
} from "@/lib/pokemon-types";
import { audioManager } from "@/lib/audio-manager";
import FloatingDamage from "@/components/floating-damage";
import KOAnimation from "@/components/ko-animation";
import ArenaBackground from "@/components/arena-background";

interface PokemonBattleProps {
  playerTeam: Pokemon[];
  enemyTeam: Pokemon[];
  onBattleEnd: (playerWon: boolean) => void;
  levelId?: number;
}

function HealthBar({ current, max, isEnemy }: { current: number; max: number; isEnemy?: boolean }) {
  const percentage = Math.max(0, (current / max) * 100);
  let barColor = "from-emerald-400 to-emerald-600 shadow-[0_0_15px_rgba(52,211,153,0.4)]";
  if (percentage <= 50) barColor = "from-amber-400 to-amber-600 shadow-[0_0_15px_rgba(fbbf24,0.4)]";
  if (percentage <= 20) barColor = "from-rose-500 to-rose-700 shadow-[0_0_15px_rgba(f43f5e,0.4)]";

  return (
    <div className={`w-full bg-black/40 rounded-full h-2.5 overflow-hidden border border-white/10 relative ${isEnemy ? "scale-x-[-1]" : ""}`}>
      <div
        className={`h-full transition-all duration-700 bg-gradient-to-r ${barColor} relative`}
        style={{ width: `${percentage}%` }}
      >
        <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent w-full" />
      </div>
    </div>
  );
}

function PokemonHUD({
  pokemon,
  isEnemy,
  isShaking,
  isAttacking,
  className
}: {
  pokemon: Pokemon;
  isEnemy: boolean;
  isShaking: boolean;
  isAttacking?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative transition-all duration-500 ${isShaking ? "animate-shake-hard" : ""} ${className || ""}`}>
      {/* Sprite Area - Optimized for fixed height */}
      <div className={`relative flex justify-center transition-transform duration-500 ${isAttacking ? (isEnemy ? "-translate-x-8 scale-110" : "translate-x-8 scale-110") : "scale-100"}`}>
        <div className={`absolute inset-0 blur-[60px] opacity-20 rounded-full ${TYPE_BADGE_COLORS[pokemon.types[0]] || "bg-slate-400"}`} />
        
        <img
          src={pokemon.sprite || "/placeholder.svg"}
          alt={pokemon.name}
          className={`w-32 h-32 sm:w-48 sm:h-48 object-contain drop-shadow-[0_15px_40px_rgba(0,0,0,0.6)] transition-all duration-500 ${pokemon.hp <= 0 ? "opacity-30 grayscale blur-[2px] scale-75 translate-y-4" : "animate-float"}`}
          style={{ imageRendering: 'pixelated' }}
        />
      </div>

      {/* Floating Mini HUD */}
      <div className={`absolute ${isEnemy ? "-top-4 lg:top-0 -left-12 lg:-left-20" : "-top-4 lg:top-0 -right-12 lg:-right-20"} z-30 transition-all duration-500`}>
        <div className={`bg-black/70 backdrop-blur-2xl border border-white/10 rounded-xl p-2 sm:p-3 w-44 sm:w-56 shadow-2xl ${pokemon.hp <= 0 ? "opacity-60 grayscale" : ""}`}>
           <div className="flex justify-between items-center mb-1">
             <span className="text-[10px] sm:text-xs font-black uppercase text-white truncate w-24 sm:w-32 italic">{pokemon.name}</span>
             <span className="text-[8px] sm:text-[10px] font-black text-cyan-400">LV.{pokemon.level || 50}</span>
           </div>
           <HealthBar current={pokemon.hp} max={pokemon.maxHp} isEnemy={isEnemy} />
           <div className="flex justify-between mt-1 px-0.5">
             <div className="flex gap-1">
               {pokemon.types.map(t => (
                 <div key={t} className={`w-1.5 h-1.5 rounded-full ${TYPE_BADGE_COLORS[t] || "bg-gray-400"}`} title={t} />
               ))}
             </div>
             <span className="text-[8px] font-black tabular-nums text-white/50">{pokemon.hp} / {pokemon.maxHp}</span>
           </div>
        </div>
      </div>
    </div>
  );
}

function TeamHUD({ team, isEnemy, activeIndex }: { team: Pokemon[]; isEnemy: boolean; activeIndex: number }) {
  return (
    <div className={`flex flex-col ${isEnemy ? "items-end" : "items-start"}`}>
      <div className="flex -space-x-2 sm:-space-x-3 mb-3">
        {team.map((p, i) => (
          <div
            key={p.id}
            className={`relative w-10 h-10 sm:w-14 sm:h-14 rounded-2xl border-2 transition-all duration-500 overflow-hidden bg-black/40 backdrop-blur-md
              ${i === activeIndex ? "border-cyan-400 z-10 scale-110 shadow-[0_0_15px_rgba(34,211,238,0.4)]" : "border-white/10 z-0 grayscale opacity-60"}
              ${p.hp <= 0 ? "opacity-20 grayscale-0 saturat-0 bg-red-900/20" : ""}
            `}
          >
            <img src={p.sprite} alt={p.name} className="w-full h-full object-contain p-1" />
            {p.hp <= 0 && (
              <div className="absolute inset-0 bg-red-500/20 flex items-center justify-center">
                <div className="w-full h-0.5 bg-red-500 rotate-45 absolute" />
              </div>
            )}
            {/* Tiny health indicator */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/50">
               <div 
                 className={`h-full transition-all duration-500 ${p.hp < p.maxHp * 0.2 ? "bg-red-500" : "bg-emerald-500"}`} 
                 style={{ width: `${(p.hp / p.maxHp) * 100}%` }}
               />
            </div>
          </div>
        ))}
      </div>
      <span className="text-[9px] sm:text-[11px] font-black tracking-[0.3em] text-white/40 uppercase italic px-1">
        {isEnemy ? "ADVERSAIRE" : "VOTRE ÉQUIPE"}
      </span>
    </div>
  );
}

export function PokemonBattle({
  playerTeam,
  enemyTeam,
  onBattleEnd,
  levelId = 1
}: PokemonBattleProps) {
  const [playerPokemon, setPlayerPokemon] = useState<Pokemon[]>(playerTeam.map((p) => ({ ...p })));
  const [enemyPokemon, setEnemyPokemon] = useState<Pokemon[]>(enemyTeam.map((p) => ({ ...p })));
  const [playerActiveIndex, setPlayerActiveIndex] = useState(0);
  const [enemyActiveIndex, setEnemyActiveIndex] = useState(0);
  const [battleLog, setBattleLog] = useState<string[]>(["Initialisation du combat..."]);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [shakingTarget, setShakingTarget] = useState<"player" | "enemy" | null>(null);
  const [attackVisual, setAttackVisual] = useState<null | { type: string; attacker: "player" | "enemy"; stage: "projectile" | "impact" }>(null);
  const [floatingDamages, setFloatingDamages] = useState<Array<{ id: string | number; damage: number; effectiveness: "super" | "normal" | "weak"; target: "player" | "enemy" }>>([]);
  const [koIds, setKoIds] = useState<number[]>([]);
  const [showIntro, setShowIntro] = useState(true);
  const [muted, setMuted] = useState(false);
  const [lastCriticalTarget, setLastCriticalTarget] = useState<null | "player" | "enemy">(null);

  const playerRef = useRef<HTMLDivElement | null>(null);
  const enemyRef = useRef<HTMLDivElement | null>(null);
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 });
  const [enemyPos, setEnemyPos] = useState({ x: 0, y: 0 });

  const levelCfg = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
  const themeClass = (() => {
    switch (levelCfg.theme) {
      case "meadow": return "from-lime-400/10 via-emerald-400/5 to-teal-400/10";
      case "dojo": return "from-orange-400/10 via-red-400/5 to-amber-400/10";
      case "stadium": return "from-blue-400/10 via-indigo-600/5 to-purple-400/10";
      case "mountain": return "from-slate-400/10 via-zinc-400/5 to-stone-400/10";
      case "temple": return "from-violet-400/10 via-fuchsia-400/5 to-pink-400/10";
      default: return "from-blue-400/10 via-blue-600/5 to-blue-800/10";
    }
  })();

  const playerActive = playerPokemon[playerActiveIndex];
  const enemyActive = enemyPokemon[enemyActiveIndex];

  useEffect(() => {
    const update = () => {
      const p = playerRef.current?.getBoundingClientRect();
      const e = enemyRef.current?.getBoundingClientRect();
      if (p) setPlayerPos({ x: p.left + p.width / 2, y: p.top + p.height / 2 });
      if (e) setEnemyPos({ x: e.left + e.width / 2, y: e.top + e.height / 2 });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [playerActiveIndex, enemyActiveIndex]);

  useEffect(() => {
    const t = setTimeout(() => setShowIntro(false), 2400);
    audioManager.unlock();
    const themeId = `music_theme_${levelCfg.theme || "meadow"}`;
    audioManager.play("level_intro", { volume: 0.6 });
    const musicTimer = window.setTimeout(() => {
      audioManager.play(themeId, { loop: true, volume: 0.35 });
    }, 450);
    return () => {
      clearTimeout(t);
      clearTimeout(musicTimer);
      audioManager.stop(themeId);
    };
  }, [levelId]);

  useEffect(() => {
    audioManager.setMasterVolume(muted ? 0 : 0.85);
  }, [muted]);

  const addLog = (message: string) => {
    setBattleLog((prev) => [...prev.slice(-3), message]);
  };

  const spawnFloatingDamage = (damage: number, attackType: string, target: "player" | "enemy") => {
    const defenderTypes = target === "player" ? playerActive.types : enemyActive.types;
    const multiplier = getTypeEffectiveness(attackType, defenderTypes);
    let eff: "super" | "normal" | "weak" = "normal";
    if (multiplier >= 1.5) eff = "super";
    else if (multiplier <= 0.75) eff = "weak";
    const id = `${Date.now()}-${Math.random().toString(36).slice(2,6)}`;
    setFloatingDamages((s) => [...s, { id, damage, effectiveness: eff, target }]);
  };

  const executeCombatCycle = async (attack: Attack, isPlayerAttacker: boolean) => {
    setIsAnimating(true);
    const attackerType = isPlayerAttacker ? "player" : "enemy";
    const defenderType = isPlayerAttacker ? "enemy" : "player";
    const attacker = isPlayerAttacker ? playerActive : enemyActive;
    const defender = isPlayerAttacker ? enemyActive : playerActive;

    // 1. Start Projectile Phase
    setAttackVisual({ type: attack.type, attacker: attackerType, stage: "projectile" });
    await new Promise(r => setTimeout(r, 600));

    // 2. Start Impact Phase
    setAttackVisual({ type: attack.type, attacker: attackerType, stage: "impact" });
    setShakingTarget(defenderType);
    
    const { damage, newHp, critical } = calculateResult(attack, attacker, defender, isPlayerAttacker);
    
    // Play sound effects based on effectiveness
    const multiplier = getTypeEffectiveness(attack.type, defender.types);
    if (critical) {
      audioManager.play("hit_critical", { volume: 1 });
      setLastCriticalTarget(defenderType);
    } else if (multiplier > 1) {
      audioManager.play("hit_super", { volume: 0.8 });
    } else if (multiplier < 1) {
      audioManager.play("hit_weak", { volume: 0.5 });
    } else {
      audioManager.play("hit_normal", { volume: 0.6 });
    }

    addLog(`${attacker.name} lance ${attack.name} !`);
    spawnFloatingDamage(damage, attack.type, defenderType);

    // Apply HP Change
    if (isPlayerAttacker) {
      const updatedEnemy = [...enemyPokemon];
      updatedEnemy[enemyActiveIndex] = { ...enemyActive, hp: newHp };
      setEnemyPokemon(updatedEnemy);
    } else {
      const updatedPlayer = [...playerPokemon];
      updatedPlayer[playerActiveIndex] = { ...playerActive, hp: newHp };
      setPlayerPokemon(updatedPlayer);
    }

    await new Promise(r => setTimeout(r, 800));
    setShakingTarget(null);
    setAttackVisual(null);
    setLastCriticalTarget(null);

    // Check for Faint
    if (newHp === 0) {
      audioManager.play("faint", { volume: 0.8 });
      setKoIds(prev => [...prev, defender.id]);
      addLog(`${defender.name} est K.O. !`);
      await new Promise(r => setTimeout(r, 1000));
      
      const teamToUpdate = isPlayerAttacker ? enemyPokemon : playerPokemon;
      const indexToUpdate = isPlayerAttacker ? enemyActiveIndex : playerActiveIndex;
      const nextIndex = findNextAlive(isPlayerAttacker ? enemyPokemon.map((p, i) => i === enemyActiveIndex ? {...p, hp: 0} : p) : playerPokemon.map((p, i) => i === playerActiveIndex ? {...p, hp: 0} : p));
      
      if (nextIndex === -1) {
        onBattleEnd(isPlayerAttacker);
        return;
      }

      if (isPlayerAttacker) setEnemyActiveIndex(nextIndex);
      else setPlayerActiveIndex(nextIndex);
    }

    setIsAnimating(false);
    if (isPlayerAttacker) {
       setIsPlayerTurn(false);
       // Enemy Turn Trigger (small delay for pacing)
       setTimeout(() => handleEnemyAction(), 800);
    } else {
       setIsPlayerTurn(true);
    }
  };

  const calculateResult = (attack: Attack, attacker: Pokemon, defender: Pokemon, isPlayer: boolean) => {
    const power = isPlayer ? attack.power : Math.floor(attack.power * levelCfg.attackMultiplier);
    let damage = calculateDamage(power, attack.type, attacker.attack, defender.defense, defender.types, attacker.level || 50);
    const critical = Math.random() < (isPlayer ? 0.15 : 0.08);
    if (critical) damage = Math.floor(damage * 1.5);
    return { damage, newHp: Math.max(0, defender.hp - damage), critical };
  };

  const findNextAlive = (team: Pokemon[]) => team.findIndex(p => p.hp > 0);

  const handleEnemyAction = async () => {
    if (enemyActive.hp <= 0) return;
    const attack = ATTACKS[Math.floor(Math.random() * ATTACKS.length)];
    audioManager.play(`attack_${attack.type}`);
    await executeCombatCycle(attack, false);
  };

  const handlePlayerAttack = (attack: Attack) => {
    if (!isPlayerTurn || isAnimating || playerActive.hp <= 0) return;
    audioManager.play(`attack_${attack.type}`);
    executeCombatCycle(attack, true);
  };

  return (
    <div className="h-[100vh] w-full flex flex-col bg-[#020617] text-white overflow-hidden relative font-sans select-none">
      {/* Dynamic Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className={`absolute inset-0 bg-gradient-to-br ${themeClass} transition-all duration-1000 opacity-20`} />
        <ArenaBackground theme={levelCfg.theme} />
        
        {/* Particle Overlay */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10 animate-shimmer" />
      </div>

      {/* Top HUD: Compact - Fixed Height */}
      <div className="relative z-40 flex justify-between items-start p-2 sm:px-6 h-[80px] shrink-0 pointer-events-none">
        <TeamHUD team={playerPokemon} isEnemy={false} activeIndex={playerActiveIndex} />
        <div className="flex flex-col items-center pointer-events-auto pt-2">
          <button 
            onClick={() => setMuted((m) => !m)} 
            className="p-2 rounded-full bg-white/10 backdrop-blur-md hover:bg-white/20 transition-all text-xs"
          >
            {muted ? "🔇" : "🔊"}
          </button>
        </div>
        <TeamHUD team={enemyPokemon} isEnemy={true} activeIndex={enemyActiveIndex} />
      </div>

      {/* Duel Arena: Flexible Height - Overflow Visible to prevent clipping heads/wings */}
      <div className="relative flex-1 w-full max-w-7xl mx-auto overflow-visible z-10">
        
        {/* PLAYER SIDE - Lifted Position */}
        <div 
          ref={playerRef} 
          className="absolute bottom-[20%] left-[10%] z-20 flex flex-col items-center transition-all duration-700"
        >
           {/* HUD Container with Scale Transform */}
          <div className="relative origin-bottom-left transform scale-75 md:scale-100">
            <PokemonHUD 
              pokemon={playerActive} 
              isEnemy={false} 
              isShaking={shakingTarget === "player"} 
              isAttacking={attackVisual?.attacker === "player" && attackVisual.stage === "projectile"}
            />
             {/* Shadow Grounding */}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-32 h-4 bg-black/60 blur-xl rounded-[100%] opacity-60 -z-1" />
          </div>
        </div>

        {/* VS TEXT - Center */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none select-none">
          <span className="text-[10vh] md:text-[20vh] font-black italic tracking-tighter text-white">VS</span>
        </div>

        {/* ENEMY SIDE - Lifted Position */}
        <div 
          ref={enemyRef} 
          className="absolute top-[20%] right-[10%] z-20 flex flex-col items-center transition-all duration-700"
        >
          <div className="relative origin-top-right transform scale-75 md:scale-100">
            <PokemonHUD 
              pokemon={enemyActive} 
              isEnemy={true} 
              isShaking={shakingTarget === "enemy"} 
              isAttacking={attackVisual?.attacker === "enemy" && attackVisual.stage === "projectile"} 
            />
             <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-32 h-4 bg-black/60 blur-xl rounded-[100%] opacity-60 -z-1" />
          </div>
        </div>

        {/* PROJECTILES LAYER */}
        {attackVisual?.stage === "projectile" && (
           <div 
             className="fixed z-[100] text-6xl animate-projectile pointer-events-none"
             style={{
               left: attackVisual.attacker === "player" ? playerPos.x : enemyPos.x,
               top: attackVisual.attacker === "player" ? playerPos.y : enemyPos.y,
               "--target-x": `${(attackVisual.attacker === "player" ? enemyPos.x : playerPos.x) - (attackVisual.attacker === "player" ? playerPos.x : enemyPos.x)}px`,
               "--target-y": `${(attackVisual.attacker === "player" ? enemyPos.y : playerPos.y) - (attackVisual.attacker === "player" ? playerPos.y : enemyPos.y)}px`
             } as any}
           >
             {attackVisual.type === "fire" ? "🔥" : attackVisual.type === "water" ? "🌊" : attackVisual.type === "electric" ? "⚡" : attackVisual.type === "grass" ? "🍃" : "💥"}
           </div>
        )}

        {/* IMPACT LAYER */}
        {attackVisual?.stage === "impact" && (
           <div 
              className="fixed z-[100] pointer-events-none flex items-center justify-center animate-ping-once"
              style={{
                left: attackVisual.attacker === "player" ? enemyPos.x : playerPos.x,
                top: attackVisual.attacker === "player" ? enemyPos.y : playerPos.y,
              }}
           >
             <div className={`w-32 h-32 rounded-full blur-2xl opacity-60 ${TYPE_BADGE_COLORS[attackVisual.type] || "bg-white"}`} />
             <div className="absolute text-5xl">💥</div>
           </div>
        )}
      </div>

      {/* Footer Area: Extra Compact (160px) */}
      <div className="relative z-50 h-[160px] shrink-0 bg-black/50 backdrop-blur-xl border-t border-white/10 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
        <div className="h-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-2 p-2 sm:p-3">
          
          {/* MOVES GRID */}
          <div className="lg:col-span-8 bg-white/5 border border-white/5 rounded-xl p-2 flex flex-col h-full shadow-lg relative overflow-hidden">
             <div className="flex justify-between items-center mb-1 px-1">
                <div className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${isPlayerTurn ? "bg-cyan-400 animate-pulse" : "bg-slate-700"}`} />
                  <span className={`text-[9px] font-black tracking-widest uppercase ${isPlayerTurn ? "text-cyan-400" : "text-white/20"}`}>
                    {isPlayerTurn ? "COMMANDES" : "ATTENTE..."}
                  </span>
                </div>
             </div>
             
             <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-1 items-center">
                {ATTACKS.map((attack) => (
                  <button
                    key={attack.name}
                    onClick={() => handlePlayerAttack(attack)}
                    disabled={!isPlayerTurn || isAnimating}
                    aria-label={`Attaque ${attack.name}`}
                    className={`group relative h-full rounded-lg border transition-all duration-200 flex flex-col justify-center px-2 overflow-hidden 
                      ${!isPlayerTurn || isAnimating 
                        ? "opacity-30 grayscale border-white/5" 
                        : "bg-cyan-500/10 border-cyan-500/30 hover:bg-cyan-500/20 active:scale-95 shadow-md"}`}
                  >
                    <span className="text-[8px] font-bold uppercase text-white/40 mb-0.5">{attack.type}</span>
                    <span className="text-xs sm:text-sm font-black italic uppercase tracking-tighter truncate leading-none">{attack.name}</span>
                    <span className="text-[8px] font-mono text-cyan-400/60 absolute bottom-1 right-2">Pwr {attack.power}</span>
                  </button>
                ))}
             </div>
          </div>

          {/* BATTLE LOG - Hidden on very small screens if needed, or compact */}
          <div className="hidden lg:flex lg:col-span-4 bg-white/5 border border-white/5 rounded-xl p-2 flex-col shadow-lg overflow-hidden relative h-full">
             <div className="flex items-center gap-2 mb-1 opacity-40">
                <div className="w-1 h-1 rounded-full bg-white" />
                <span className="text-[8px] font-black tracking-widest uppercase">JOURNAL</span>
             </div>
             <div className="flex flex-col-reverse gap-0.5 overflow-y-auto scrollbar-hide flex-1">
                {battleLog.map((log, i) => (
                   <div key={i} className={`text-[10px] font-medium border-l-2 pl-2 transition-all duration-300 ${i === battleLog.length - 1 ? "border-cyan-500 text-white" : "border-white/10 text-white/30"}`}>
                      {log}
                   </div>
                ))}
             </div>
          </div>

        </div>
      </div>

      {/* OVERLAYS: KEEP EXISTING */}
      <div className="fixed inset-0 pointer-events-none z-[60]">
        {floatingDamages.map((f, index) => (
          <div
            key={f.id}
            className="absolute"
            style={{
              left: f.target === "enemy" ? enemyPos.x : playerPos.x,
              top: f.target === "enemy" ? enemyPos.y - 100 : playerPos.y - 100,
            }}
          >
            <FloatingDamage
              id={f.id}
              damage={f.damage}
              effectiveness={f.effectiveness}
              onDone={(id) => setFloatingDamages(s => s.filter(fl => fl.id !== id))}
              index={index}
            />
          </div>
        ))}
      </div>

      {koIds.map((id) => (
        <KOAnimation
          key={id}
          x={id === enemyActive.id ? enemyPos.x : playerPos.x}
          y={id === enemyActive.id ? enemyPos.y : playerPos.y}
        />
      ))}

      {showIntro && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center animate-fade-out-slow pointer-events-none">
          <div className="text-center transform animate-hero-enter">
            <span className="text-xs font-black tracking-[0.8em] text-cyan-500 uppercase mb-4 block">MISSION DE COMBAT</span>
            <h2 className="text-white text-5xl sm:text-6xl font-black italic tracking-widest uppercase mb-6 drop-shadow-[0_0_30px_rgba(255,255,255,0.3)]">
              {levelCfg.name}
            </h2>
            <div className="w-64 h-1.5 bg-white/10 mx-auto rounded-full overflow-hidden border border-white/5">
              <div className="h-full bg-cyan-400 animate-progress-fast" />
            </div>
          </div>
        </div>
      )}

      {lastCriticalTarget && (
          <div className="fixed z-[150] inset-0 pointer-events-none flex items-center justify-center">
              <div className="flex flex-col items-center animate-critical-hit">
                <div className="bg-gradient-to-r from-red-600 to-rose-700 text-white px-8 py-4 rounded-full font-black italic text-3xl shadow-[0_0_50px_rgba(220,38,38,0.5)] uppercase tracking-tighter border-4 border-white/20">
                    IMPACT CRITIQUE !
                </div>
              </div>
          </div>
      )}

      <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%) skewX(-15deg); }
          100% { transform: translateX(200%) skewX(-15deg); }
        }
        .animate-shimmer {
          animation: shimmer 3s infinite linear;
        }
        
        @keyframes hero-enter {
          0% { opacity: 0; transform: scale(0.9) translateY(20px); letter-spacing: 0.1em; }
          100% { opacity: 1; transform: scale(1) translateY(0); letter-spacing: 0.3em; }
        }
        .animate-hero-enter {
          animation: hero-enter 1s cubic-bezier(0.2, 0, 0.2, 1);
        }

        @keyframes projectile {
          0% { transform: translate(0, 0) scale(1); opacity: 1; }
          90% { transform: translate(calc(var(--target-x) * 0.9), calc(var(--target-y) * 0.9)) scale(1.2); opacity: 1; }
          100% { transform: translate(var(--target-x), var(--target-y)) scale(1.5); opacity: 0; }
        }
        .animate-projectile {
          animation: projectile 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }

        @keyframes ping-once {
          0% { transform: scale(0.5); opacity: 0; }
          50% { transform: scale(1.2); opacity: 1; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        .animate-ping-once {
          animation: ping-once 0.5s ease-out forwards;
        }

        @keyframes critical-hit {
          0% { transform: scale(0.8) translateY(20px); opacity: 0; }
          20% { transform: scale(1.1) translateY(0); opacity: 1; }
          80% { transform: scale(1) translateY(0); opacity: 1; }
          100% { transform: scale(1.05) translateY(-10px); opacity: 0; }
        }
        .animate-critical-hit {
          animation: critical-hit 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0); }
          50% { transform: translateY(-15px) rotate(1deg); }
        }
        .animate-float {
          animation: float 4s ease-in-out infinite;
        }

        @keyframes fade-out-slow {
          0% { opacity: 1; }
          80% { opacity: 1; }
          100% { opacity: 0; }
        }
        .animate-fade-out-slow {
          animation: fade-out-slow 2.8s forwards;
        }

        @keyframes progress-fast {
          0% { width: 0; }
          100% { width: 100%; }
        }
        .animate-progress-fast {
          animation: progress-fast 2s ease-out forwards;
        }

        @keyframes shake-hard {
          0%, 100% { transform: translate(0, 0); }
          10%, 30%, 50%, 70%, 90% { transform: translate(-8px, 0); }
          20%, 40%, 60%, 80% { transform: translate(8px, 0); }
        }
        .animate-shake-hard {
          animation: shake-hard 0.4s ease-in-out;
        }

        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
