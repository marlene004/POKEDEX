"use client";
import { useCallback, useMemo, useState } from "react";
import { Item, Move, Pokemon } from "../types/pokemon";
import { createTeam } from "./usePokemon";
import {
  applyStatusEffect,
  applyStatStage,
  canAct,
  computeDamage,
  rollAccuracy
} from "../lib/battle-engine";
import { audioManager } from "../lib/audio-manager";

type ActiveIndices = { player: number; enemy: number };

export function useBattle() {
  const [playerTeam, setPlayerTeam] = useState<Pokemon[]>(() =>
    createTeam([
      { id: 1, level: 5 },
      { id: 4, level: 5 },
      { id: 7, level: 5 },
      { id: 25, level: 6 },
      { id: 133, level: 6 },
      { id: 16, level: 5 }
    ])
  );
  const [enemyTeam, setEnemyTeam] = useState<Pokemon[]>(() =>
    createTeam([
      { id: 74, level: 7 },
      { id: 41, level: 7 },
      { id: 92, level: 8 },
      { id: 129, level: 9 },
      { id: 1, level: 7 },
      { id: 4, level: 8 }
    ])
  );

  const [active, setActive] = useState<ActiveIndices>({ player: 0, enemy: 0 });
  const [log, setLog] = useState<string[]>(["Le combat commence !"]);
  const [playerTurn, setPlayerTurn] = useState<boolean>(true);
  const [battleOver, setBattleOver] = useState<
    false | "player" | "enemy" | "none"
  >(false);
  const [switchOpen, setSwitchOpen] = useState<boolean>(false);
  const [lastHit, setLastHit] = useState<null | {
    targetSide: "player" | "enemy";
    moveType: Pokemon["types"][number];
    damage: number;
    effectiveness: number;
    isCritical: boolean;
  }>(null);

  const player = playerTeam[active.player];
  const enemy = enemyTeam[active.enemy];

  const pushLog = useCallback((msg: string) => setLog((l) => [...l, msg]), []);

  const isFainted = (p: Pokemon) => p.currentHp <= 0 || p.fainted;

  const checkBattleEnd = useCallback(
    (pt: Pokemon[], et: Pokemon[]) => {
      const playerAlive = pt.some((p) => !isFainted(p));
      const enemyAlive = et.some((p) => !isFainted(p));
      if (!playerAlive && !enemyAlive) {
        setBattleOver("none");
        pushLog("Match nul !");
        return true;
      }
      if (!playerAlive) {
        setBattleOver("enemy");
        pushLog("Défaite... L'équipe est K.O.");
        return true;
      }
      if (!enemyAlive) {
        setBattleOver("player");
        pushLog("Victoire ! L'ennemi est K.O.");
        return true;
      }
      return false;
    },
    [pushLog]
  );

  const chooseNextEnemyIfFainted = useCallback(
    (team: Pokemon[], idx: number) => {
      if (isFainted(team[idx])) {
        const nextIdx = team.findIndex((p) => !isFainted(p));
        return nextIdx === -1 ? idx : nextIdx;
      }
      return idx;
    },
    []
  );

  const executeMove = useCallback(
    (attackerSide: "player" | "enemy", move: Move) => {
      const atkTeam = attackerSide === "player" ? playerTeam : enemyTeam;
      const defTeam = attackerSide === "player" ? enemyTeam : playerTeam;
      const atkIdx = attackerSide === "player" ? active.player : active.enemy;
      const defIdx = attackerSide === "player" ? active.enemy : active.player;
      const attacker = atkTeam[atkIdx];
      const defender = defTeam[defIdx];

      if (attacker.fainted) return;
      if (move.currentPp <= 0) {
        pushLog(`${attacker.name} n'a plus de PP pour ${move.name}!`);
        return;
      }
      if (!canAct(attacker)) {
        pushLog(`${attacker.name} ne peut pas agir !`);
        return;
      }

      // Deduct PP
      const newAtkTeam = atkTeam.map((p, i) =>
        i === atkIdx
          ? {
              ...p,
              moves: p.moves.map((m) =>
                m.name === move.name
                  ? { ...m, currentPp: Math.max(0, m.currentPp - 1) }
                  : m
              )
            }
          : p
      );

      // Play attack charge/launch sound
      audioManager.play(`attack_${move.type}`);

      if (move.category === "status" || move.power === 0) {
        const { attacker: na, defender: nd } = applyStatStage(
          attacker,
          defender,
          move.effect
        );
        const statusApplied = applyStatusEffect(nd, move.effect);
        const updatedDefTeam = defTeam.map((p, i) =>
          i === defIdx ? { ...nd, statusCondition: statusApplied } : p
        );
        if (attackerSide === "player") {
          setPlayerTeam(newAtkTeam);
          setEnemyTeam(updatedDefTeam);
        } else {
          setEnemyTeam(newAtkTeam);
          setPlayerTeam(updatedDefTeam);
        }
        pushLog(`${attacker.name} utilise ${move.name}!`);
        return;
      }

      if (!rollAccuracy(move)) {
        pushLog(
          `${attacker.name} utilise ${move.name}, mais l'attaque échoue !`
        );
        audioManager.play("miss", { volume: 0.4 });
        attackerSide === "player"
          ? setPlayerTeam(newAtkTeam)
          : setEnemyTeam(newAtkTeam);
        return;
      }

      const { damage, isCritical, effectiveness } = computeDamage(
        attacker,
        defender,
        move
      );
      const newDefTeam = defTeam.map((p, i) =>
        i === defIdx
          ? {
              ...p,
              currentHp: Math.max(0, p.currentHp - damage),
              fainted: Math.max(0, p.currentHp - damage) <= 0
            }
          : p
      );
      // Impact sounds based on effectiveness
      if (effectiveness > 1) audioManager.play("hit_super", { volume: 0.8 });
      else if (effectiveness < 1)
        audioManager.play("hit_weak", { volume: 0.5 });
      else audioManager.play("hit_normal", { volume: 0.6 });

      const dmgRatio = damage / defender.stats.hp;
      audioManager.play(dmgRatio > 0.4 ? "damage_heavy" : "damage_light", {
        volume: 0.6
      });

      if (attackerSide === "player") {
        setPlayerTeam(newAtkTeam);
        setEnemyTeam(newDefTeam);
      } else {
        setEnemyTeam(newAtkTeam);
        setPlayerTeam(newDefTeam);
      }
      let msg = `${attacker.name} utilise ${move.name}! (-${damage} HP)`;
      if (isCritical) msg += " ⭐ Coup critique!";
      if (effectiveness > 1) msg += " 💥 C'est super efficace!";
      if (effectiveness === 0) msg += " ❌ Sans effet!";
      if (effectiveness > 0 && effectiveness < 1)
        msg += " 😕 Ce n'est pas très efficace...";
      pushLog(msg);

      setLastHit({
        targetSide: attackerSide === "player" ? "enemy" : "player",
        moveType: move.type,
        damage,
        effectiveness,
        isCritical
      });

      // Faint handling
      const defMon = newDefTeam[defIdx];
      if (defMon.currentHp <= 0) {
        audioManager.play("faint", { volume: 0.8 });
        pushLog(`${defMon.name} est K.O.!`);
        const next = chooseNextEnemyIfFainted(defTeam, defIdx);
        if (attackerSide === "player")
          setActive((a) => ({ ...a, enemy: next }));
        else setActive((a) => ({ ...a, player: next }));
      }
    },
    [playerTeam, enemyTeam, active, pushLog, chooseNextEnemyIfFainted]
  );

  const takeTurn = useCallback(
    (playerMove?: Move) => {
      const p = playerTeam[active.player];
      const e = enemyTeam[active.enemy];
      // Order: priority then speed
      const pMove =
        playerMove ?? p.moves.find((m) => m.currentPp > 0) ?? p.moves[0];
      const eMove = e.moves.find((m) => m.currentPp > 0) ?? e.moves[0];
      const pPriority = pMove?.priority ?? 0;
      const ePriority = eMove?.priority ?? 0;

      const playerFirst =
        pPriority === ePriority
          ? p.stats.speed >= e.stats.speed
          : pPriority > ePriority;
      if (playerFirst) {
        executeMove("player", pMove);
        setPlayerTurn(false);
        setTimeout(() => {
          if (checkBattleEnd(playerTeam, enemyTeam)) return;
          executeMove("enemy", eMove);
          setPlayerTurn(true);
          checkBattleEnd(playerTeam, enemyTeam);
        }, 400);
      } else {
        executeMove("enemy", eMove);
        setTimeout(() => {
          if (checkBattleEnd(playerTeam, enemyTeam)) return;
          executeMove("player", pMove);
          setPlayerTurn(true);
          checkBattleEnd(playerTeam, enemyTeam);
        }, 400);
      }
    },
    [
      active.player,
      active.enemy,
      playerTeam,
      enemyTeam,
      executeMove,
      checkBattleEnd
    ]
  );

  const onPlayerMove = useCallback(
    (moveIndex: number) => {
      if (!playerTurn || battleOver) return;
      const p = playerTeam[active.player];
      const move = p.moves[moveIndex];
      takeTurn(move);
    },
    [playerTurn, battleOver, playerTeam, active.player, takeTurn]
  );

  const canSwitchTo = useCallback(
    (idx: number, team: Pokemon[]) => {
      if (idx === active.player) return false;
      return !isFainted(team[idx]);
    },
    [active.player]
  );

  const switchPlayerPokemon = useCallback(
    (idx: number) => {
      if (!playerTurn || battleOver) return;
      if (!canSwitchTo(idx, playerTeam)) return;
      pushLog(`Vous envoyez ${playerTeam[idx].name} !`);
      setActive((a) => ({ ...a, player: idx }));
      setPlayerTurn(false);
      // Free enemy turn after switch
      setTimeout(() => {
        const e = enemyTeam[active.enemy];
        const eMove = e.moves.find((m) => m.currentPp > 0) ?? e.moves[0];
        executeMove("enemy", eMove);
        setPlayerTurn(true);
      }, 300);
    },
    [
      playerTurn,
      battleOver,
      canSwitchTo,
      playerTeam,
      enemyTeam,
      active.enemy,
      executeMove,
      pushLog
    ]
  );

  const restart = useCallback(() => {
    setPlayerTeam(
      createTeam([
        { id: 1, level: 5 },
        { id: 4, level: 5 },
        { id: 7, level: 5 },
        { id: 25, level: 6 },
        { id: 133, level: 6 },
        { id: 16, level: 5 }
      ])
    );
    setEnemyTeam(
      createTeam([
        { id: 74, level: 7 },
        { id: 41, level: 7 },
        { id: 92, level: 8 },
        { id: 129, level: 9 },
        { id: 1, level: 7 },
        { id: 4, level: 8 }
      ])
    );
    setActive({ player: 0, enemy: 0 });
    setLog(["Le combat commence !"]);
    setBattleOver(false);
    setPlayerTurn(true);
  }, []);

  const items: Item[] = useMemo(
    () => [
      {
        name: "Potion",
        type: "healing",
        quantity: 3,
        effect: (p) => ({
          ...p,
          currentHp: Math.min(p.stats.hp, p.currentHp + 20)
        })
      }
    ],
    []
  );

  const useItemOnActive = useCallback(
    (itemName: string) => {
      if (!playerTurn || battleOver) return;
      const itemIdx = items.findIndex(
        (i) => i.name === itemName && i.quantity > 0
      );
      if (itemIdx === -1) return;
      const item = items[itemIdx];
      setPlayerTeam((t) =>
        t.map((p, i) => (i === active.player ? item.effect(p) : p))
      );
      pushLog(`Vous utilisez ${item.name} sur ${player.name}.`);
      setPlayerTurn(false);
      setTimeout(() => {
        const e = enemyTeam[active.enemy];
        const eMove = e.moves.find((m) => m.currentPp > 0) ?? e.moves[0];
        executeMove("enemy", eMove);
        setPlayerTurn(true);
      }, 300);
    },
    [
      items,
      playerTurn,
      battleOver,
      active.player,
      active.enemy,
      player?.name,
      enemyTeam,
      executeMove,
      pushLog
    ]
  );

  return {
    playerTeam,
    enemyTeam,
    active,
    player,
    enemy,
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
  };
}
