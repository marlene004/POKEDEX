"use client";

import { LEVELS, LevelConfig } from "@/lib/pokemon-types";
import { audioManager } from "@/lib/audio-manager";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function LevelSelection({
  levelProgress,
  selectedLevel,
  onSelect
}: {
  levelProgress: number;
  selectedLevel: number | null;
  onSelect: (levelId: number) => void;
}) {
  const router = useRouter();
  const [teamCount, setTeamCount] = useState(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("playerTeam");
      const arr = saved ? JSON.parse(saved) : [];
      if (Array.isArray(arr)) setTeamCount(arr.length);
    } catch {}
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-white">Choisissez un niveau</h2>
        <button
          className="text-sm bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded"
          onClick={() => {
            audioManager.unlock();
            audioManager.play("level_select", { volume: 0.5 });
            router.push("/pokedex");
          }}
        >
          Pokédex ({teamCount}/6)
        </button>
      </div>

      <div className="grid grid-cols-5 gap-4">
        {LEVELS.map((lvl) => {
          const unlocked = lvl.id <= levelProgress;
          const isSelected = selectedLevel === lvl.id;
          return (
            <button
              key={lvl.id}
              onClick={() => {
                audioManager.unlock();
                if (unlocked) {
                  audioManager.play("level_select", { volume: 0.5 });
                  onSelect(lvl.id);
                } else {
                  audioManager.play("menu_cancel", { volume: 0.5 });
                }
              }}
              disabled={!unlocked}
              className={`rounded-xl p-3 bg-white/90 backdrop-blur text-center flex flex-col items-center gap-2 shadow-md transition transform hover:scale-105 disabled:opacity-50 ${
                isSelected ? "ring-4 ring-yellow-300" : ""
              }`}
            >
              <img
                src={lvl.portrait || "/placeholder.png"}
                alt={lvl.title}
                className="w-20 h-20 object-cover rounded-full"
              />
              <div className="text-sm font-semibold text-gray-800">
                {lvl.title}
              </div>
              <div className="text-xs text-gray-600">
                {unlocked ? "Débloqué" : "Verrouillé"}
              </div>
            </button>
          );
        })}
      </div>
      <p className="text-sm text-white/90 mt-3">
        Niveaux débloqués: {levelProgress} / {LEVELS.length}
      </p>
    </div>
  );
}

export default LevelSelection;
