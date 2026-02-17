"use client";

import React, { useMemo, useState, useEffect, useRef } from "react";
import { Pokemon, TYPE_COLORS, TYPE_BADGE_COLORS } from "@/lib/pokemon-types";
import { audioManager } from "@/lib/audio-manager";

// --- HealthBar Component ---
export function HealthBar({ current, max }: { current: number; max: number }) {
  const [displayed, setDisplayed] = useState(current);
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    // Progressive drain towards current over ~800ms
    if (animRef.current) cancelAnimationFrame(animRef.current);
    const start = displayed;
    const target = current;
    const duration = 800;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      
      const value = Math.round(start + (target - start) * eased);
      setDisplayed(value);
      
      if (t < 1) {
        // Tick sound every few frames if draining
        if (target < start && Math.floor(t * 30) % 5 === 0) {
           // Optional: audioManager.play("hp_drain_tick", { volume: 0.1 });
        }
        animRef.current = requestAnimationFrame(step);
      }
    };
    animRef.current = requestAnimationFrame(step);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [current]);

  const pct = Math.max(0, Math.min(100, Math.round((displayed / max) * 100)));
  const color = useMemo(() => {
    if (pct > 50) return "bg-gradient-to-r from-emerald-400 to-emerald-600";
    if (pct > 20) return "bg-gradient-to-r from-amber-400 to-orange-500";
    return "bg-gradient-to-r from-red-500 to-rose-700";
  }, [pct]);

  return (
    <div className="relative w-full h-3 sm:h-4 bg-slate-900/80 rounded-full overflow-hidden border border-white/10 ring-1 ring-black/20 shadow-inner">
      <div
        className={`h-full ${color} ${pct < 20 && displayed > 0 ? "animate-pulse" : ""}`}
        style={{ width: `${pct}%`, transition: "width 100ms linear" }}
      />
      
      {/* Gloss Effect */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />
      
      <div className="absolute inset-0 flex items-center justify-center text-[9px] sm:text-[10px] font-bold text-white/90 drop-shadow-md">
        {displayed}/{max}
      </div>
    </div>
  );
}

// --- PokemonHUD Component ---
interface PokemonHUDProps {
  pokemon: Pokemon;
  isEnemy: boolean;
  isShaking?: boolean;
  isAttacking?: boolean;
}

export function PokemonHUD({ pokemon, isEnemy, isShaking, isAttacking }: PokemonHUDProps) {
  // Compute animation classes
  let animClass = "transition-all duration-500";
  if (isShaking) animClass += " animate-shake-hard filter brightness-150 saturate-50";
  if (isAttacking) animClass += isEnemy ? " -translate-x-8 scale-110" : " translate-x-8 scale-110";

  return (
    <div className={`relative group ${animClass}`}>
        {/* Main Sprite Container */}
       <div className="relative">
          <img
            src={pokemon.sprite}
            alt={pokemon.name}
            className={`
              w-48 h-48 sm:w-64 sm:h-64 object-contain drop-shadow-2xl 
              ${isEnemy ? "scale-x-[-1] filter drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]" : "filter drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]"}
              ${pokemon.hp <= 0 ? "grayscale opacity-50 blur-sm transition-all duration-1000" : ""}
            `}
          />
       </div>

       {/* Floating Info Card */}
       <div 
         className={`
           absolute ${isEnemy ? "-bottom-12 left-0 sm:-left-12" : "-bottom-12 right-0 sm:-right-12"}
           bg-black/60 backdrop-blur-md border border-white/10 p-3 rounded-xl shadow-xl
           min-w-[180px] sm:min-w-[220px] transform transition-all duration-300
           ${pokemon.hp <= 0 ? "opacity-0 translate-y-4" : "opacity-100"}
         `}
       >
         <div className="flex justify-between items-end mb-1">
            <span className="font-bold text-white tracking-tight drop-shadow-md">{pokemon.name}</span>
            <span className="text-xs text-yellow-400 font-mono bg-black/40 px-1.5 rounded">Lv.{pokemon.level || 50}</span>
         </div>
         
         <HealthBar current={pokemon.hp} max={pokemon.maxHp} />
         
         <div className="flex gap-1 mt-2">
            {pokemon.types.map(t => (
                <div 
                  key={t}
                  className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider text-white shadow-sm ${TYPE_BADGE_COLORS[t] || "bg-gray-500"}`}
                >
                  {t}
                </div>
            ))}
         </div>
       </div>
    </div>
  );
}

// --- TeamHUD Component ---
export function TeamHUD({ team, isEnemy, activeIndex }: { team: Pokemon[]; isEnemy: boolean; activeIndex: number }) {
  return (
    <div className={`flex items-center gap-1.5 ${isEnemy ? "flex-row-reverse" : "flex-row"}`}>
       {team.map((p, i) => {
         const isActive = i === activeIndex;
         const isFainted = p.hp <= 0;
         let statusColor = "bg-slate-700";
         
         if (isFainted) statusColor = "bg-slate-800 opacity-50";
         else if (p.hp < p.maxHp * 0.2) statusColor = "bg-red-500 animate-pulse";
         else if (p.hp < p.maxHp * 0.5) statusColor = "bg-yellow-500";
         else statusColor = "bg-green-500";
         
         if (isActive) statusColor = "bg-white animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.5)]";

         return (
            <div 
               key={i} 
               className={`
                  relative w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 transition-all duration-300 overflow-hidden bg-black/40 backdrop-blur
                  ${isActive ? "border-cyan-400 scale-110 z-10" : "border-white/10 scale-90 opacity-70"}
               `}
            >
               <img 
                  src={p.sprite} 
                  alt="" 
                  className={`w-full h-full object-cover transform ${isFainted ? "grayscale opacity-50" : ""}`} 
               />
               
               {/* Health Indictor Dot */}
               <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-black ${statusColor}`} />
            </div>
         );
       })}
    </div>
  );
}
