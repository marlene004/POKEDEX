"use client";
import React, { useEffect } from "react";
import { audioManager } from "../lib/audio-manager";
import { Confetti } from "./Confetti";
import { RainEffect } from "./RainEffect";

export function VictoryScreen({
  winner,
  onRestart
}: {
  winner: false | "player" | "enemy" | "none";
  onRestart: () => void;
}) {
  if (!winner) return null;
  const title =
    winner === "player"
      ? "Victoire !"
      : winner === "enemy"
        ? "Défaite"
        : "Match nul";
  const color =
    winner === "player"
      ? "bg-green-600"
      : winner === "enemy"
        ? "bg-red-600"
        : "bg-gray-600";
  useEffect(() => {
    if (winner === "player")
      audioManager.play("music_victory", { volume: 0.7 });
    else if (winner === "enemy")
      audioManager.play("music_defeat", { volume: 0.5 });
    return () => {
      audioManager.stop("music_victory");
      audioManager.stop("music_defeat");
    };
  }, [winner]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      {winner === "player" && <Confetti />}
      {winner === "enemy" && <RainEffect />}
      <div className="rounded-2xl p-8 text-white backdrop-blur bg-white/10 border border-white/20 w-[420px] text-center">
        <h2 className="text-3xl font-extrabold mb-4">{title}</h2>
        <p className="mb-6 opacity-80">Le combat est terminé.</p>
        <button
          onClick={() => {
            audioManager.unlock();
            audioManager.play("menu_confirm", { volume: 0.45 });
            onRestart();
          }}
          className={`px-4 py-2 rounded ${color} hover:opacity-90 transition`}
        >
          Recommencer
        </button>
      </div>
    </div>
  );
}
