"use client";
import React from "react";
import { audioManager } from "../lib/audio-manager";
import { Pokemon } from "../types/pokemon";

export function AttackMenu({
  pokemon,
  disabled,
  onMove,
  onSwitchOpen,
  onItem
}: {
  pokemon: Pokemon;
  disabled?: boolean;
  onMove: (idx: number) => void;
  onSwitchOpen: () => void;
  onItem: () => void;
}) {
  return (
    <div className="bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-xl p-4 shadow-2xl h-full flex gap-4">
      <div className="flex-1 grid grid-cols-2 gap-3">
        {pokemon.moves.map((m, idx) => (
          <button
            key={m.name}
            aria-label={`Utiliser ${m.name}`}
            disabled={disabled || m.currentPp <= 0}
            onClick={() => {
              audioManager.unlock();
              audioManager.play("menu_confirm", { volume: 0.4 });
              onMove(idx);
            }}
            className={`
              relative group overflow-hidden rounded-xl p-4 text-left transition-all
              ${m.currentPp > 0 
                ? "bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20" 
                : "bg-red-900/20 border border-red-900/30 opacity-60 cursor-not-allowed"}
            `}
          >
            <div className="flex justify-between items-start mb-1">
              <span className="font-bold text-lg">{m.name}</span>
              <span className="text-xs uppercase tracking-wider opacity-60 bg-white/10 px-2 py-0.5 rounded">{m.type}</span>
            </div>
            <div className="flex justify-between text-sm opacity-70 group-hover:opacity-100">
               <span>{m.category}</span>
               <span className={`${m.currentPp <= 5 ? "text-red-400" : ""}`}>PP {m.currentPp}/{m.pp}</span>
            </div>
            {/* Hover glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 w-48">
        <button
          onClick={() => {
             audioManager.unlock();
             audioManager.play("menu_select", { volume: 0.35 });
             onSwitchOpen();
          }}
          className="flex-1 rounded-xl bg-blue-600/80 hover:bg-blue-500/80 text-white font-bold flex items-center justify-center gap-2 transition shadow-lg border-b-4 border-blue-800 active:border-b-0 active:translate-y-1"
        >
          <span>🔄</span> Pokémon
        </button>
        <button
          onClick={() => {
            audioManager.unlock();
            audioManager.play("menu_confirm", { volume: 0.4 });
            onItem();
          }}
          className="flex-1 rounded-xl bg-amber-600/80 hover:bg-amber-500/80 text-white font-bold flex items-center justify-center gap-2 transition shadow-lg border-b-4 border-amber-800 active:border-b-0 active:translate-y-1"
        >
          <span>🎒</span> Sac
        </button>
        <button
            className="rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white flex items-center justify-center py-2 transition text-sm"
        >
            Fuir
        </button>
      </div>
    </div>
  );
}
