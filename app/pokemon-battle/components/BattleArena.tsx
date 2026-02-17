"use client";
import React, { useEffect } from "react";
import { BattleSprite } from "./BattleSprite";
import { BattleHUD } from "./BattleHUD";
import { AttackMenu } from "./AttackMenu";
import { TeamSelector } from "./TeamSelector";
import { BattleLog } from "./BattleLog";
import { VictoryScreen } from "./VictoryScreen";
import { useBattle } from "../hooks/useBattle";
import { DamageNumber } from "./DamageNumber";
import { ImpactParticles } from "./ImpactParticles";
import { useScreenShake } from "../hooks/useScreenShake";
import { preloadDefaultSounds } from "../lib/sounds";
import { audioManager } from "../lib/audio-manager";

export function BattleArena() {
  const {
    playerTeam,
    enemyTeam,
    player,
    enemy,
    active,
    log,
    playerTurn,
    battleOver,
    switchOpen,
    setSwitchOpen,
    onPlayerMove,
    switchPlayerPokemon,
    restart,
    useItemOnActive,
    canSwitchTo,
    lastHit
  } = useBattle();
  const { shake } = useScreenShake();

  // One-time: preload sounds and unlock audio on first pointer
  useEffect(() => {
    preloadDefaultSounds();
    const unlockOnPointer = () => audioManager.unlock();
    window.addEventListener("pointerdown", unlockOnPointer, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlockOnPointer);
    };
  }, []);

  // Shake on impact proportional to damage
  useEffect(() => {
    if (!lastHit) return;
    const ratio =
      lastHit.damage /
      (lastHit.targetSide === "enemy" ? enemy.stats.hp : player.stats.hp);
    if (ratio > 0.3) shake("heavy");
    else if (ratio > 0.15) shake("medium");
    else shake("light");
  }, [lastHit, enemy.stats.hp, player.stats.hp, shake]);

  return (
    <div className="flex flex-col w-full max-w-6xl mx-auto gap-4 pb-8">
      {/* ARENA AREA */}
      <div className="relative min-h-[500px] md:min-h-[600px] flex-1 bg-black/10 rounded-3xl overflow-hidden border border-white/5 shadow-2xl backdrop-blur-sm">
        {/* Environment Decor (Optional) */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/20 pointer-events-none" />

        {/* ENEMY ZONE */}
        <div className="absolute top-12 left-8 md:left-12 z-20">
            <BattleHUD pokemon={enemy} side="enemy" />
        </div>
        <div className="absolute top-24 right-12 md:right-24 z-10">
            <BattleSprite pokemon={enemy} side="enemy" />
        </div>

        {/* PLAYER ZONE */}
        <div className="absolute bottom-12 left-12 md:left-24 z-10">
            <BattleSprite pokemon={player} side="player" />
        </div>
        <div className="absolute bottom-24 right-8 md:right-12 z-20">
            <BattleHUD pokemon={player} side="player" />
        </div>

        {/* VFX LAYER */}
        {lastHit && (
          <>
            <ImpactParticles
              type={lastHit.moveType}
              side={lastHit.targetSide}
              effectiveness={lastHit.effectiveness}
            />
            <DamageNumber
              damage={lastHit.damage}
              side={lastHit.targetSide}
              isCritical={lastHit.isCritical}
            />
          </>
        )}
      </div>

      {/* CONTROL PANEL */}
      <div className="h-auto min-h-[200px] grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 h-full">
            <AttackMenu
                pokemon={player}
                disabled={!playerTurn || !!battleOver}
                onMove={onPlayerMove}
                onSwitchOpen={() => setSwitchOpen(true)}
                onItem={() => useItemOnActive("Potion")}
            />
        </div>
        <div className="h-48 md:h-full hidden md:block">
            <BattleLog messages={log} />
        </div>
      </div>

      {/* OVERLAYS */}
      {switchOpen && (
        <TeamSelector
          team={playerTeam}
          activeIndex={active.player}
          canSwitchTo={canSwitchTo}
          onSelect={(idx) => {
            switchPlayerPokemon(idx);
            setSwitchOpen(false);
          }}
          onClose={() => setSwitchOpen(false)}
        />
      )}

      <VictoryScreen winner={battleOver} onRestart={restart} />
    </div>
  );
}
