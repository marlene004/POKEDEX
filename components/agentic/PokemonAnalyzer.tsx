"use client";

import React, { useState, useMemo } from 'react';
import { agentAPI } from '@/lib/agent-api';
import { Pokemon } from '@/lib/pokemon-types';
import { PokemonSearchInput } from './PokemonSearchInput';

interface PokemonAnalyzerProps {
  defaultLevel: number;
  allPokemon: Pokemon[]; 
  initialPokemon?: string | null; // [NEW]
  onClose: () => void;
}

export function PokemonAnalyzer({ defaultLevel, allPokemon, initialPokemon, onClose }: PokemonAnalyzerProps) {
  const [searchTerm, setSearchTerm] = useState(initialPokemon || '');
  const [selectedPokemon, setSelectedPokemon] = useState<string>(initialPokemon || '');
  const [level, setLevel] = useState(defaultLevel || 50);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-analyze if initialPokemon provided - ONLY ONCE
  const hasAnalyzed = React.useRef(false);
  React.useEffect(() => {
    if (initialPokemon && !hasAnalyzed.current) {
        hasAnalyzed.current = true;
        handleAnalyze(initialPokemon);
    }
  }, [initialPokemon]);

  // Filter pokemon for autocomplete
  const filteredPokemon = useMemo(() => {
    if (!searchTerm) return [];
    return allPokemon.filter(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    ).slice(0, 5); 
  }, [searchTerm, allPokemon]);

  const handleSelect = (name: string) => {
    setSearchTerm(name);
    setSelectedPokemon(name);
  };

  const handleAnalyze = async (pokemonToAnalyze?: string) => {
    const target = pokemonToAnalyze || selectedPokemon || searchTerm;
    if (!target || !target.trim()) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await agentAPI.analyzePokemon(target, level);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Erreur lors de l'analyse");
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
            <span className="text-3xl">🔍</span> Analyser un Pokémon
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
            <div className="flex gap-4">
                <PokemonSearchInput 
                    allPokemon={allPokemon}
                    value={selectedPokemon}
                    onChange={setSelectedPokemon}
                    placeholder="Choisir un Pokémon à analyser..."
                    autoFocus
                />
                
                <button 
                  onClick={() => handleAnalyze()} 
                  disabled={loading || !selectedPokemon}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-blue-500/30 flex items-center justify-center min-w-[120px]"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : 'Analyser'}
                </button>
            </div>
            
            {/* Hidden level selector for now */}
          </div>
          
          {/* ... result ... */}
          
          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}
          
          {result && (
            <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
              <div className="p-4 bg-slate-100 border-b border-slate-200 font-semibold text-slate-700 flex justify-between items-center">
                <span>{result.pokemon}</span>
                <span className="text-xs px-2 py-1 bg-white rounded-md border border-slate-200">Lvl {result.level}</span>
              </div>
              <div className="p-6 whitespace-pre-wrap font-mono text-sm text-slate-600 leading-relaxed">
                {result.analysis}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
