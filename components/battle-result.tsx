"use client";

import { useEffect } from "react";
import { audioManager } from "@/lib/audio-manager";
import Confetti from "@/components/confetti";
import { LEVELS } from "@/lib/pokemon-types";

export function BattleResult({
  playerWon,
  onReplay,
  unlockedNextLevel,
  onProceedNext,
  nextLevelTitle,
  canProceedNext,
  onOptimize,
  onSummary,
  isSimulation = false // [NEW]
}: {
  playerWon: boolean;
  onReplay: () => void;
  unlockedNextLevel?: number | null;
  onProceedNext?: () => void;
  nextLevelTitle?: string | null;
  canProceedNext?: boolean;
  onOptimize: () => void;
  onSummary: () => void;
  isSimulation?: boolean; // [NEW]
}) {
  useEffect(() => {
    if (isSimulation) return; // No music for simulation results
    if (playerWon) audioManager.play("music_victory", { volume: 0.7 });
    else audioManager.play("music_defeat", { volume: 0.5 });
    return () => {
      audioManager.stop("music_victory");
      audioManager.stop("music_defeat");
    };
  }, [playerWon, isSimulation]);

  return (
    <div className="relative min-h-screen flex items-center justify-center p-6">
      {playerWon && !isSimulation && <Confetti />}
      <div className="bg-white/95 backdrop-blur rounded-3xl shadow-2xl p-12 text-center max-w-md w-full">
        <div
          className={`text-8xl mb-6 ${playerWon ? "animate-bounce" : ""}`}
          style={{ animationDuration: "1s" }}
        >
          {isSimulation ? "🤖" : (playerWon ? "🏆" : "💔")}
        </div>

        <h1
          className={`text-4xl sm:text-5xl font-bold mb-4 ${
            playerWon
              ? "text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500"
              : "text-gray-600"
          }`}
        >
          {isSimulation 
            ? "Simulation Terminée" 
            : (playerWon ? "Victoire !" : "Défaite...")}
        </h1>

        <p className="text-gray-600 text-lg mb-3">
          {isSimulation 
            ? `Le ${playerWon ? "Joueur 1 (Gauche)" : "Joueur 2 (Droite)"} a remporté le combat simulate.`
            : (playerWon
                ? "Félicitations ! Vous avez vaincu l'équipe adverse !"
                : "Votre équipe a été vaincue. Retentez votre chance !")}
        </p>

        {playerWon && !isSimulation && (
          <div className="mb-6">
            {unlockedNextLevel &&
            unlockedNextLevel >= 1 &&
            unlockedNextLevel <= LEVELS.length ? (
              <div className="text-green-600 font-semibold">
                Vous avez débloqué :{" "}
                {nextLevelTitle || LEVELS[unlockedNextLevel - 1].title} ! 🎉
              </div>
            ) : (
              <div className="text-gray-700 font-semibold">
                Tous les niveaux sont débloqués. Bravo ! 🎉
              </div>
            )}
          </div>
        )}

      {/* OPTIONS */}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center mt-6 flex-wrap">
          
          {/* Replay Button */}
          <button
             onClick={() => {
                if (!isSimulation) {
                    audioManager.unlock();
                    audioManager.play("menu_confirm", { volume: 0.45 });
                }
                onReplay();
             }}
             className="px-6 py-3 bg-white/10 border border-black/10 text-gray-700 text-lg font-bold rounded-xl hover:bg-black/5 transition-all shadow-lg"
          >
             {isSimulation ? "Rejouer Simu" : "Rejouer"}
          </button>

          {/* AI Optimizer (Defeat only, not sim) */}
          {!playerWon && !isSimulation && (
            <button
               onClick={onOptimize}
               className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white border border-white/20 transition-all font-bold text-lg active:scale-95 shadow-[0_0_20px_rgba(124,58,237,0.4)] flex items-center gap-2 animate-pulse"
            >
               <span className="text-xl">⚡</span> IA
            </button>
          )}
          
          {/* Summary Button */}
          <button
             onClick={onSummary}
             className="px-6 py-3 bg-blue-100 text-blue-700 border border-blue-200 text-lg font-bold rounded-xl hover:bg-blue-200 transition-all shadow-lg flex items-center gap-2"
          >
             📊 Résumé
          </button>

          {/* Next Level (Victory only, not sim) */}
          {playerWon && !isSimulation && onProceedNext && (
            <button
              onClick={() => {
                if (!canProceedNext) return;
                audioManager.unlock();
                audioManager.play("menu_confirm", { volume: 0.45 });
                onProceedNext();
              }}
              disabled={!canProceedNext}
              className={`px-6 py-3 text-lg font-bold rounded-xl transition-all shadow-lg ${
                canProceedNext
                  ? "bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700 hover:scale-105"
                  : "bg-gray-300 text-gray-600 cursor-not-allowed"
              }`}
            >
              Niveau Suivant
            </button>
          )}
       </div>
      </div>
    </div>
  );
}
