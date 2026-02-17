"use client";

import React, { useState } from 'react';
import { agentAPI } from '@/lib/agent-api';
import { LEVELS, Pokemon } from '@/lib/pokemon-types';

interface BattleSimulatorProps {
  defaultLevel: number;
  onClose: () => void;
  playerTeam: Pokemon[]; // [NEW] Pass player current team
}

export function BattleSimulator({ defaultLevel, onClose, playerTeam }: BattleSimulatorProps) {
  const [mode, setMode] = useState<'custom' | 'level'>('level');
  const [levelId, setLevelId] = useState<number>(1);
  
  const [teamA, setTeamA] = useState(playerTeam.map(p => p.name).join(', ') || '');
  const [teamB, setTeamB] = useState('');
  const [simLevel, setSimLevel] = useState(defaultLevel || 50);
  
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSimulate = async () => {
    // If Mode is Level, we need to "guess" the team or use a placeholder
    // For this demo, let's use a "representative" team for the level if available, 
    // or just pass the level name and let the Agent infer (if agent logic supported it).
    // The current Agent expects CSV strings. 
    
    // Hardcoded teams for demo purposes since we don't have persistence of enemy teams easily accessible here without fetching
    const levelTeams: Record<number, string> = {
        1: "Bulbasaur, Charmander, Squirtle", // Beginner
        2: "Pikachu, Eevee, Snorlax", // Expert
        3: "Gyarados, Arcanine, Exeggutor", // Champion
        4: "Dragonite, Tyranitar, Metagross", // Master
        5: "Mewtwo, Lugia, Rayquaza" // Legend
    };

    let finalTeamB = teamB;
    if (mode === 'level') {
        const selected = LEVELS.find(l => l.id === levelId);
        if (selected) {
             finalTeamB = levelTeams[levelId] || "Pikachu";
        }
    }

    const listA = teamA.split(',').map(s => s.trim()).filter(Boolean);
    const listB = finalTeamB.split(',').map(s => s.trim()).filter(Boolean);
    
    if (listA.length === 0 || listB.length === 0) {
      setError('Veuillez définir les deux équipes (ou choisir un niveau valide).');
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const data = await agentAPI.simulateBattle(listA, listB, simLevel);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Erreur lors de la simulation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <span className="text-3xl">⚔️</span> Simuler un Combat
          </h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-gray-100"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {/* Body */}
        <div className="p-6 space-y-6">
          
          {/* Mode Switcher */}
          <div className="flex bg-gray-100 p-1 rounded-xl">
             <button 
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${mode === 'level' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:bg-gray-200'}`}
                onClick={() => setMode('level')}
             >
                Contre un Niveau (IA du Jeu)
             </button>
             <button 
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${mode === 'custom' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:bg-gray-200'}`}
                onClick={() => setMode('custom')}
             >
                Personnalisé (PvP)
             </button>
          </div>


          <div className="grid md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-2">
               <span className="text-sm font-semibold text-gray-700">Votre Équipe</span>
               <textarea 
                  placeholder="Ex: Pikachu, Charizard..."
                  value={teamA}
                  onChange={e => setTeamA(e.target.value)}
                  className="px-4 py-3 rounded-xl border border-gray-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none h-32 resize-none text-sm"
               />
            </label>
            
            <label className="flex flex-col gap-2">
               <span className="text-sm font-semibold text-gray-700">Adversaire</span>
               {mode === 'custom' ? (
                   <textarea 
                      placeholder="Ex: Mewtwo, Gengar..."
                      value={teamB}
                      onChange={e => setTeamB(e.target.value)}
                      className="px-4 py-3 rounded-xl border border-gray-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none h-32 resize-none text-sm"
                   />
               ) : (
                   <div className="h-32 flex flex-col gap-2">
                       <select 
                            value={levelId}
                            onChange={e => setLevelId(Number(e.target.value))}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none bg-white font-medium"
                       >
                           {LEVELS.map(l => (
                               <option key={l.id} value={l.id}>{l.name}</option>
                           ))}
                       </select>
                       <div className="flex-1 bg-amber-50 rounded-xl border border-amber-100 p-3 flex items-center justify-center text-amber-700 text-xs text-center italic">
                           L'équipe type du {LEVELS.find(l => l.id === levelId)?.name} sera utilisée pour la simulation.
                       </div>
                   </div>
               )}
            </label>
          </div>
            
          <button 
            onClick={handleSimulate} 
            disabled={loading}
            className="w-full px-6 py-4 bg-amber-500 hover:bg-amber-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-amber-500/30 flex items-center justify-center text-lg"
          >
            {loading ? (
             <>
               <span className="animate-spin mr-2">🎮</span> Simulation en cours...
             </>
            ) : '⚔️ Simuler 100 Combats'}
          </button>
          
          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}
          
          {result && (
            <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
               <div className="p-4 bg-slate-100 border-b border-slate-200 font-semibold text-slate-700">
                  Résultats de la simulation (Monte Carlo)
               </div>
              <div className="p-6 whitespace-pre-wrap font-mono text-sm text-slate-600 leading-relaxed">
                {result.battle_result}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
