import React from "react";

export type BattleMemberStats = {
  id: number;
  name: string;
  types: string[];
  damageDealt: number;
  damageTaken: number;
  koCount: number;
  attacksUsed: Record<string, number>;
  remainingHp: number;
  fainted: boolean;
};

export type BattleSummary = {
  playerWon: boolean;
  playerStats: BattleMemberStats[];
  enemyStats: BattleMemberStats[];
  startedAt: number;
  endedAt: number;
  levelId?: number;
};

export default function BattleResults({
  summary,
  onClose
}: {
  summary: BattleSummary;
  onClose: () => void;
}) {
  const fmt = (ts: number) =>
    new Date(ts).toLocaleString(undefined, { hour12: false });

  const Card = ({
    title,
    members
  }: {
    title: string;
    members: BattleMemberStats[];
  }) => (
    <div className="bg-white/90 rounded-xl p-3">
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <div className="space-y-2">
        {members.map((m) => (
          <div
            key={m.id}
            className="border border-gray-200 rounded-lg p-2 text-sm"
          >
            <div className="flex items-center justify-between">
              <div className="font-semibold">{m.name}</div>
              <div className="text-xs text-gray-600">
                {m.types.join(" • ")}
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1">
              <div>DMG infligés: {m.damageDealt}</div>
              <div>DMG subis: {m.damageTaken}</div>
              <div>KOs: {m.koCount}</div>
              <div>HP restant: {m.remainingHp}</div>
              <div>État: {m.fainted ? "KO" : "Actif"}</div>
            </div>
            <div className="mt-1">
              <div className="text-xs font-medium">Attaques utilisées:</div>
              <div className="flex flex-wrap gap-1 mt-1">
                {Object.entries(m.attacksUsed).map(([name, count]) => (
                  <span
                    key={name}
                    className="text-xs bg-gray-100 border border-gray-200 rounded px-2 py-0.5"
                  >
                    {name}: {count}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="text-xl font-bold">
            Résultats du combat • {summary.playerWon ? "Victoire" : "Défaite"}
          </h2>
          <div className="text-xs text-gray-600">
            {fmt(summary.startedAt)} → {fmt(summary.endedAt)}
            {summary.levelId ? ` • Niveau ${summary.levelId}` : ""}
          </div>
        </div>
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card title="Équipe Joueur" members={summary.playerStats} />
          <Card title="Équipe Adverse" members={summary.enemyStats} />
        </div>
        <div className="p-4 border-t flex items-center justify-end gap-2">
          <button
            className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300"
            onClick={onClose}
          >
            Fermer
          </button>
          <a
            href="/history"
            className="px-3 py-1 rounded bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Voir l’historique
          </a>
        </div>
      </div>
    </div>
  );
}