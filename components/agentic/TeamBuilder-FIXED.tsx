"use client";

import React, { useState, useEffect } from 'react';
import { agentAPI } from '@/lib/agent-api';
import { Pokemon, LEVELS } from '@/lib/pokemon-types';
import { fetchPokemonDetails } from '@/lib/pokemon-utils';

interface TeamBuilderProps {
  defaultLevel: number;
  allPokemon: Pokemon[];
  levelProgress: number;
  onApplyTeam: (team: Pokemon[]) => void;
  onClose: () => void;
}

export function TeamBuilder({ defaultLevel, allPokemon, levelProgress, onApplyTeam, onClose }: TeamBuilderProps) {
  const getLevelIdFromNumber = (num: number) => {
    const mapping: Record<number, number> = { 5: 1, 25: 2, 45: 3, 65: 4, 85: 5 };
    return mapping[num] || 1;
  };
  
  const [levelId, setLevelId] = useState(getLevelIdFromNumber(defaultLevel));
  const [mustInclude, setMustInclude] = useState('');
  const numPokemon = 3;
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedLevel = LEVELS.find(l => l.id === levelId) || LEVELS[0];

  const handleBuild = async () => {
    setLoading(true);
    setError(null);
    try {
      const includeList = mustInclude ? mustInclude.split(',').map(s => s.trim()) : [];
      const data = await agentAPI.buildTeam(levelId, includeList, numPokemon);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Erreur lors de la construction");
    } finally {
      setLoading(false);
    }
  };

  const handleApplyTeam = async (text: string) => {
    setLoading(true);
    try {
      if (levelId > levelProgress) {
        setError(`❌ Niveau non débloqué! Vous devez d'abord gagner les niveaux précédents.`);
        setLoading(false);
        return;
      }
      
      console.log('=== EXTRACTING POKEMON ===');
      console.log('Text:', text);
      
      // Extract names from "Pokémon 1: Name" format
      const pokemonNames: string[] = [];
      const lines = text.split(/\r?\n/);
      
      lines.forEach(line => {
        const match = line.match(/Pok[ée]mon\s+\d+\s*:\s*(.+)/i);
        if (match) {
          const name = match[1].trim();
          pokemonNames.push(name);
          console.log('✓ Extracted:', name);
        }
      });
      
      console.log('Total:', pokemonNames.length);
      
      if (pokemonNames.length === 0) {
        throw new Error(`Impossible d'extraire les noms`);
      }
      
      // Fetch from API
      console.log('Fetching from API...');
      const promises = pokemonNames.slice(0, 3).map(name => fetchPokemonDetails(name));
      const newTeam = (await Promise.all(promises)).filter(Boolean) as Pokemon[];
      
      console.log('✓ Loaded:', newTeam.map(p => p.name));
      
      if (newTeam.length === 0) {
        throw new Error("Impossible de charger les Pokémon");
      }
      
      onApplyTeam(newTeam);
      onClose();
    } catch (e: any) {
      console.error('Error:', e);
      setError("Erreur: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <span className="text-3xl">🏗️</span> Team Builder
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-gray-100">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="space-y-4">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-gray-700">Niveau</span>
              <select value={levelId} onChange={e => setLevelId(Number(e.target.value))} className="px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none bg-white">
                {LEVELS.map(l => (
                  <option key={l.id} value={l.id}>{l.name} (Niveau {l.aiLevel})</option>
                ))}
              </select>
            </label>
          </div>
          
          <button onClick={handleBuild} disabled={loading} className="w-full px-6 py-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-emerald-500/30 flex items-center justify-center text-lg">
            {loading ? <><span className="animate-spin mr-2">🔄</span> Construction...</> : '🚀 Construire l\'Équipe'}
          </button>
          
          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}
          
          {result && (
            <div className="space-y-4">
              <div className="p-3 bg-emerald-100 border border-emerald-300 rounded-xl">
                <h3 className="font-bold text-emerald-900 text-center">
                  ✨ Équipe suggérée (Niveau {result.level})
                </h3>
              </div>
              
              <div className="bg-blue-50 rounded-xl border border-blue-200 overflow-hidden">
                <div className="p-3 bg-blue-100 border-b border-blue-200 font-semibold text-blue-900 flex items-center gap-2">
                  <span>💡</span> Pourquoi cette équipe?
                </div>
                <div className="p-4 whitespace-pre-wrap text-sm text-blue-800 leading-relaxed max-h-64 overflow-y-auto">
                  {result.team}
                </div>
              </div>
              
              <button onClick={() => handleApplyTeam(result.team)} className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-green-500/30 flex items-center justify-center text-lg">
                <span className="mr-2">✅</span> Utiliser cette équipe
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
