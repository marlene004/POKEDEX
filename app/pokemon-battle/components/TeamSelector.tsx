"use client";
import React from "react";
import { Pokemon } from "../types/pokemon";
import { audioManager } from "../lib/audio-manager";

export function TeamSelector({
  team,
  activeIndex,
  canSwitchTo,
  onSelect,
  onClose
}: {
  team: Pokemon[];
  activeIndex: number;
  canSwitchTo: (idx: number, team: Pokemon[]) => boolean;
  onSelect: (idx: number) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="w-[560px] max-w-[90vw] rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4 text-white">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold">Choisir un Pokémon</h3>
          <button
            onClick={() => {
              audioManager.unlock();
              audioManager.play("menu_cancel", { volume: 0.35 });
              onClose();
            }}
            className="px-2 py-1 bg-white/20 rounded hover:bg-white/30"
          >
            Fermer
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {team.map((p, idx) => (
            <button
              disabled={!canSwitchTo(idx, team)}
              onClick={() => {
                audioManager.unlock();
                audioManager.play("menu_confirm", { volume: 0.4 });
                onSelect(idx);
              }}
              className={`rounded-xl p-3 bg-white/10 hover:bg-white/20 transition text-left ${idx === activeIndex ? "ring-2 ring-blue-400" : ""} disabled:opacity-40`}
            >
              <div className="flex items-center gap-2">
                <img src={p.spriteUrl} alt={p.name} className="w-14 h-14" />
                <div>
                  <div className="font-semibold">{p.name}</div>
                  <div className="text-xs opacity-75">Nv. {p.level}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
