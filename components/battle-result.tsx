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
  canProceedNext
}: {
  playerWon: boolean;
  onReplay: () => void;
  unlockedNextLevel?: number | null;
  onProceedNext?: () => void;
  nextLevelTitle?: string | null;
  canProceedNext?: boolean;
}) {
  useEffect(() => {
    if (playerWon) audioManager.play("music_victory", { volume: 0.7 });
    else audioManager.play("music_defeat", { volume: 0.5 });
    return () => {
      audioManager.stop("music_victory");
      audioManager.stop("music_defeat");
    };
  }, [playerWon]);
  return (
    <div className="relative min-h-screen flex items-center justify-center p-6">
      {playerWon && <Confetti />}
      <div className="bg-white/95 backdrop-blur rounded-3xl shadow-2xl p-12 text-center max-w-md w-full">
        <div
          className={`text-8xl mb-6 ${playerWon ? "animate-bounce" : ""}`}
          style={{ animationDuration: "1s" }}
        >
          {playerWon ? "🏆" : "💔"}
        </div>

        <h1
          className={`text-5xl font-bold mb-4 ${
            playerWon
              ? "text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500"
              : "text-gray-600"
          }`}
        >
          {playerWon ? "Victory!" : "Defeat..."}
        </h1>

        <p className="text-gray-600 text-lg mb-3">
          {playerWon
            ? "Congratulations! You defeated the enemy team!"
            : "Your team was defeated. Better luck next time!"}
        </p>
        {playerWon && (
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

      {/* DEFEAT OPTIONS */}
      {!playerWon && (
         <div className="flex flex-col gap-3 sm:flex-row sm:justify-center mt-6">
            <button
               onClick={() => {
                  audioManager.unlock();
                  audioManager.play("menu_confirm", { volume: 0.45 });
                  onReplay();
               }}
               className="px-6 py-3 bg-white/10 border border-white/20 text-gray-700 text-lg font-bold rounded-xl hover:bg-white/20 transition-all hover:scale-105 shadow-lg"
            >
               Réessayer
            </button>
         </div>
      )}

      {/* VICTORY OPTIONS */}
      {playerWon && (
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center mt-6">
          <button
            onClick={() => {
              audioManager.unlock();
              audioManager.play("menu_confirm", { volume: 0.45 });
              onReplay();
            }}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-lg font-bold rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all hover:scale-105 shadow-lg"
          >
            Rejouer ce niveau
          </button>
          
          {onProceedNext && (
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
              Passer au niveau suivant
            </button>
          )}
        </div>
      )}
      </div>
    </div>
  );
}
