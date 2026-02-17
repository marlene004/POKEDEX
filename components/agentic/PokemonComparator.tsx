"use client";

import React, { useState, useEffect } from 'react';
import { agentAPI } from '@/lib/agent-api';
import { PokemonSearchInput } from './PokemonSearchInput';
import { Pokemon } from '@/lib/pokemon-types';

interface PokemonComparatorProps {
  defaultLevel: number;
  allPokemon: Pokemon[];
  onClose: () => void;
  initialPokemon1?: string;
  initialPokemon2?: string;
  onDuelSimulated?: (result: any) => void; // [NEW]
}

export function PokemonComparator({ defaultLevel, allPokemon, onClose, initialPokemon1, initialPokemon2, onDuelSimulated }: PokemonComparatorProps) {
  const [pokemon1, setPokemon1] = useState(initialPokemon1 || '');
  const [pokemon2, setPokemon2] = useState(initialPokemon2 || '');
  const [level, setLevel] = useState(defaultLevel || 50);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [simulating, setSimulating] = useState(false); // [NEW] Loading state for duel sim
  const [error, setError] = useState<string | null>(null);

  const hasInitialized = React.useRef(false); // [NEW] Track initialization to prevent loops

  // Auto-compare if both initial values provided, but only once!
  useEffect(() => {
    if (initialPokemon1 && initialPokemon2 && !hasInitialized.current) {
        hasInitialized.current = true;
        // Small timeout to let UI settle first
        const timer = setTimeout(async () => {
            if (!pokemon1.trim() || !pokemon2.trim()) return;
            if (loading || simulating) return;
            
            setLoading(true);
            setError(null);
            setResult(null);

            try {
              await new Promise(resolve => requestAnimationFrame(resolve));
              const data = await agentAPI.comparePokemon(pokemon1, pokemon2, level);
              setResult(data);
            } catch (err: any) {
              console.error(err);
              setError(err.message || "Erreur lors de la comparaison");
            } finally {
              setLoading(false);
            }
        }, 100);
        return () => clearTimeout(timer);
    }
  }, [initialPokemon1, initialPokemon2]);

  const handleCompare = async () => {
    // Basic validation
    if (!pokemon1.trim() || !pokemon2.trim()) return;
    if (loading || simulating) return; // Prevent double clicks
    
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Use requestAnimationFrame to ensure UI updates before heavy lifting
      await new Promise(resolve => requestAnimationFrame(resolve));
      
      const data = await agentAPI.comparePokemon(pokemon1, pokemon2, level);
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Erreur lors de la comparaison");
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateDuel = async () => {
      if (!result || !onDuelSimulated) return;
      
      setSimulating(true);
      try {
          // Determine winner from result or default
          let winnerName = result.winner;
          
          // Fallback if winner is "Inconnu" or not set, try to guess or default to P1
          if (!winnerName || winnerName === "Inconnu") {
              winnerName = pokemon1; 
          }

          
          // Map name to "player" or "enemy"
          // We assume Pokemon 1 is Player, Pokemon 2 is Enemy for this duel
          const winnerSide = (winnerName.toLowerCase() === pokemon1.toLowerCase()) ? 'player' : 'enemy';
          
          // Trigger Visual Duel via callback
          onDuelSimulated({
              playerTeam: [{ name: pokemon1 }], // Pseudo-Pokemon, page.tsx needs to hydrate this or use name
              enemyTeam: [{ name: pokemon2 }],
              winner: winnerSide,
              level: level
          });
          
      } catch (err: any) {
          setError(err.message || "Erreur lors de la simulation du duel");
      } finally {
          setSimulating(false);
      }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <span className="text-3xl">⚖️</span> Comparer 2 Pokémon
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
          <div className="flex flex-col gap-4">
            <div className="grid md:grid-cols-[1fr,auto,1fr] gap-4 items-center">
               <PokemonSearchInput 
                  allPokemon={allPokemon}
                  value={pokemon1}
                  onChange={setPokemon1}
                  placeholder="Pokémon 1 (Vous)"
               />
               
               <div className="bg-white shadow-sm border border-gray-200 rounded-full w-10 h-10 flex items-center justify-center font-black text-gray-400 text-xs shrink-0 mx-auto">VS</div>
               
               <PokemonSearchInput 
                  allPokemon={allPokemon}
                  value={pokemon2}
                  onChange={setPokemon2}
                  placeholder="Pokémon 2 (Adversaire)"
               />
            </div>

            <button 
                onClick={handleCompare} 
                disabled={loading || simulating || !pokemon1.trim() || !pokemon2.trim()}
                className="w-full px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-indigo-500/30 flex items-center justify-center"
            >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : 'Comparer'}
            </button>
          </div>
          
          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}
          
          {result && (
            <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
               <div className="p-4 bg-slate-100 border-b border-slate-200 font-semibold text-slate-700 flex justify-between items-center">
                  <span>Résultat de la comparaison</span>
                  {result.winner && result.winner !== "Inconnu" && (
                      <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full border border-green-200">
                          Vainqueur : {result.winner}
                      </span>
                  )}
               </div>
              <div className="p-6 text-slate-700 leading-relaxed text-base">
                {result.comparison.split('\n').map((line: string, i: number) => {
                  if (!line.trim()) return <br key={i} />;
                  
                  // Simple bold parsing for **text**
                  const parts = line.split(/(\*\*.*?\*\*)/g);
                  
                  return (
                    <p key={i} className={`mb-2 ${line.trim().startsWith('-') ? 'pl-4 border-l-2 border-indigo-200' : ''}`}>
                      {parts.map((part, j) => {
                         if (part.startsWith('**') && part.endsWith('**')) {
                             return <strong key={j} className="text-indigo-900 font-bold">{part.slice(2, -2)}</strong>;
                         }
                         return part;
                      })}
                    </p>
                  );
                })}
              </div>
              
              {/* Simulate Duel Button */}
              {onDuelSimulated && (
                  <div className="p-4 bg-slate-100 border-t border-slate-200 flex justify-center">
                      <button
                          onClick={handleSimulateDuel}
                          disabled={simulating}
                          className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold rounded-xl shadow-lg hover:shadow-orange-500/30 transition-all flex items-center gap-2 transform hover:-translate-y-1 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                          {simulating ? (
                             <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>Génération du combat...</span>
                             </>
                          ) : (
                             <>
                                <span>⚔️</span>
                                <span>Simuler le Duel & Voir le Résumé</span>
                             </>
                          )}
                      </button>
                  </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
