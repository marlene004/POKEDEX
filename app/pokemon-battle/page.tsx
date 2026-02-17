"use client";
import React from "react";
import { BattleArena } from "./components/BattleArena";

export default function PokemonBattlePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white">
      <div className="max-w-6xl mx-auto pt-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-extrabold">Pokémon Battle</h1>
          <button
            onClick={async () => {
              try {
                await fetch("/api/logout", { method: "POST" });
              } catch {}
              window.location.href = "/login";
            }}
            className="px-3 py-1.5 rounded bg-white/10 border border-white/20 hover:bg-white/20"
          >
            Déconnexion
          </button>
        </div>
        <BattleArena />
      </div>
    </div>
  );
}
