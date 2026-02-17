"use client";

import React, { useState } from 'react';
import { PokemonComparator } from './PokemonComparator';
import { TeamBuilder } from './TeamBuilder';
import { BattleSimulator } from './BattleSimulator';
import { TeamOptimizer } from './TeamOptimizer';
import { BattleSummary } from './BattleSummary';

import { Pokemon } from '@/lib/pokemon-types';

interface AgentPanelProps {
  currentBattleLevel: number;
  lastBattleResult: any;
  allPokemon: Pokemon[]; // [NEW]
  playerTeam: Pokemon[]; // [NEW]
  levelProgress: number; // [NEW] Current unlocked level
  onLevelChange: (level: number) => void;
  onApplyTeam: (team: Pokemon[]) => void; // [NEW]
  initialView?: string | null; // [NEW] Allow controlling the view from parent
  onAnalyzeClick?: () => void; // [NEW] Delegate analysis to parent
  onCompareClick?: () => void; // [NEW] Delegate comparison to parent
  onTeamBuildClick?: () => void; // [NEW] Delegate team building to parent
}

export function AgentPanel({ currentBattleLevel, lastBattleResult, allPokemon, playerTeam, levelProgress, onLevelChange, onApplyTeam, initialView, onAnalyzeClick, onCompareClick, onTeamBuildClick }: AgentPanelProps) {
  const [activeView, setActiveView] = useState<string | null>(initialView || null);
  const [showBattleSummary, setShowBattleSummary] = useState(false);
  const [simulatedResult, setSimulatedResult] = useState<any>(null); // [NEW] Result from Comparison Duel
  
  // React to prop changes if parent wants to force a view (e.g. from Optimize button)
  React.useEffect(() => {
    if (initialView) setActiveView(initialView);
  }, [initialView]);
  
  const showOptimize = lastBattleResult && lastBattleResult.winner === 'enemy'; // Show if player lost
  
  return (
    <div className="w-full bg-gradient-to-br from-indigo-600 to-purple-700 p-6 rounded-3xl shadow-xl my-8 text-white relative overflow-hidden group">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />

      <div className="relative z-10">

      
         <div className="flex flex-wrap gap-4 justify-center">
            <button 
               className="px-6 py-3 bg-blue-500 hover:bg-blue-400 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-blue-400/50 hover:-translate-y-1 active:translate-y-0 flex items-center gap-2"
               onClick={() => {
                   if (onAnalyzeClick) onAnalyzeClick();
               }}
            >
               <span>🔍</span> Analyser
            </button>
            
            <button 
               className="px-6 py-3 bg-purple-500 hover:bg-purple-400 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-purple-400/50 hover:-translate-y-1 active:translate-y-0 flex items-center gap-2"
               onClick={() => {
                   if (onCompareClick) onCompareClick();
               }}
            >
               <span>⚖️</span> Comparer
            </button>
            
            <button 
               className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-emerald-400/50 hover:-translate-y-1 active:translate-y-0 flex items-center gap-2"
               onClick={() => {
                   if (onTeamBuildClick) onTeamBuildClick();
               }}
            >
               <span>🏗️</span> Team Builder
            </button>
            
            {showOptimize && (
               <button 
               className="px-6 py-3 bg-rose-500 hover:bg-rose-400 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-rose-400/50 hover:-translate-y-1 active:translate-y-0 flex items-center gap-2 animate-pulse"
               onClick={() => setActiveView('optimize')}
               >
               <span>⚡</span> Optimiser
               </button>
            )}
            
            {(lastBattleResult || simulatedResult) && (
               <button 
               className="px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-cyan-400/50 hover:-translate-y-1 active:translate-y-0 flex items-center gap-2"
               onClick={() => setShowBattleSummary(true)}
               >
               <span>📊</span> Résumé
               </button>
            )}
         </div>
      </div>
      
      {/* Modals */}
      
      {activeView === 'compare' && (
        <PokemonComparator 
          defaultLevel={currentBattleLevel}
          allPokemon={allPokemon}
          onClose={() => setActiveView(null)}
          onDuelSimulated={(result: any) => {
              setSimulatedResult(result);
              setShowBattleSummary(true);
              setActiveView(null); // Optional: close comparator? Or keep it open? Maybe close to show summary.
          }}
        />
      )}
      
      {activeView === 'build' && (
        <TeamBuilder 
          defaultLevel={currentBattleLevel}
          allPokemon={allPokemon}
          levelProgress={levelProgress}
          onApplyTeam={onApplyTeam}
          onClose={() => setActiveView(null)}
        />
      )}
      
      {activeView === 'simulate' && (
        <BattleSimulator 
          defaultLevel={currentBattleLevel}
          playerTeam={playerTeam}
          onClose={() => setActiveView(null)}
        />
      )}
      
      {activeView === 'optimize' && (
        <TeamOptimizer 
          battleResult={lastBattleResult}
          level={currentBattleLevel}
          onClose={() => setActiveView(null)}
        />
      )}
      
      {showBattleSummary && (lastBattleResult || simulatedResult) && (
        <BattleSummary 
          result={simulatedResult || lastBattleResult}
          onClose={() => setShowBattleSummary(false)}
        />
      )}
    </div>
  );
}
