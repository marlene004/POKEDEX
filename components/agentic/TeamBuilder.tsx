"use client";

import React, { useState, useEffect } from 'react';
import { agentAPI } from '@/lib/agent-api';
import { Pokemon, LEVELS } from '@/lib/pokemon-types';
import { fetchPokemonDetails } from '@/lib/pokemon-utils';

interface TeamBuilderProps {
  defaultLevel: number;
  allPokemon: Pokemon[]; // [NEW] Needed for validation
  levelProgress: number; // [NEW] Current unlocked level
  onApplyTeam: (team: Pokemon[]) => void;
  onClose: () => void;
}

export function TeamBuilder({ defaultLevel, allPokemon, levelProgress, onApplyTeam, onClose }: TeamBuilderProps) {
  // Map defaultLevel to level ID (1-5)
  const getLevelIdFromNumber = (num: number) => {
    const mapping: Record<number, number> = { 5: 1, 25: 2, 45: 3, 65: 4, 85: 5 };
    return mapping[num] || 1;
  };
  
  const [levelId, setLevelId] = useState(getLevelIdFromNumber(defaultLevel));
  const [mustInclude, setMustInclude] = useState('');
  const numPokemon = 3; // Always 3 Pokémon for battle
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Debug: Log allPokemon on mount
  useEffect(() => {
    console.log('TeamBuilder mounted');
    console.log('allPokemon count:', allPokemon.length);
    console.log('First 10 Pokemon:', allPokemon.slice(0, 10).map(p => ({ name: p.name, id: p.id })));
    console.log('Sample names:', allPokemon.slice(0, 20).map(p => p.name));
  }, [allPokemon]);

  const selectedLevel = LEVELS.find(l => l.id === levelId) || LEVELS[0];

  const handleBuild = async () => {
    setLoading(true);
    setError(null);
    try {
      const includeList = mustInclude ? mustInclude.split(',').map(s => s.trim()) : [];
      // Pass level ID instead of raw level number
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
          // Check if level is unlocked
          if (levelId > levelProgress) {
              setError(`❌ Niveau non débloqué! Vous devez d'abord gagner les niveaux précédents (actuellement débloqué: Niveau ${levelProgress}).`);
              setLoading(false);
              return;
          }
          
          console.log('=== EXTRACTING POKEMON NAMES ===');
          console.log('Text received:', text);
          
          // Extract Pokemon names from format "Pokémon 1: Name"
          const pokemonNames: string[] = [];
          const lines = text.split(/\r?\n/);
          
          lines.forEach(line => {
              // Match "Pokémon X: Name" or "Pokemon X: Name"
              const match = line.match(/Pok[ée]mon\s+\d+\s*:\s*(.+)/i);
              if (match) {
                  const name = match[1].trim();
                  pokemonNames.push(name);
                  console.log('✓ Extracted:', name);
              }
          });
          
          console.log('Total extracted:', pokemonNames.length);
          console.log('Names:', pokemonNames);
          
          if (pokemonNames.length === 0) {
              console.error('NO NAMES EXTRACTED!');
              console.error('Text was:', text);
              throw new Error(`Impossible d'extraire les noms de Pokémon. Format attendu: "Pokémon 1: Nom"`);
          }
          
          // Fetch Pokemon details directly from API by name
          console.log('Fetching Pokemon details from API...');
          const promises = pokemonNames.slice(0, 3).map(name => fetchPokemonDetails(name));
          const newTeam = (await Promise.all(promises)).filter(Boolean) as Pokemon[];
          
          console.log('Fetched', newTeam.length, 'Pokemon');
          console.log('Team:', newTeam.map(p => p.name));
          
          if (newTeam.length === 0) {
              throw new Error("Impossible de charger les détails des Pokémon depuis l'API.");
          }
          
          console.log('✓✓ Team ready!');
          onApplyTeam(newTeam);
          // Parent will handle closing via the callback
      } catch (e:any) {
          console.error('Error in handleApplyTeam:', e);
          setError("Impossible d'appliquer l'équipe: " + e.message);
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
            <span className="text-3xl">🏗️</span> Construire une Équipe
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
          <div className="space-y-4">
            <label className="flex flex-col gap-2">
               <span className="text-sm font-semibold text-gray-700">Niveau de difficulté</span>
               <select 
                  value={levelId} 
                  onChange={e => setLevelId(Number(e.target.value))}
                  className="px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none bg-white"
               >
                  {LEVELS.map(lvl => (
                    <option key={lvl.id} value={lvl.id}>
                      {lvl.name} (Niveau {lvl.id === 1 ? 5 : lvl.id === 2 ? 25 : lvl.id === 3 ? 45 : lvl.id === 4 ? 65 : 85})
                    </option>
                  ))}
               </select>
            </label>
            
            {/* Show difficulty description */}
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <span className="text-2xl">{levelId === 1 ? '🌱' : levelId === 2 ? '⚡' : levelId === 3 ? '🏆' : levelId === 4 ? '👑' : '💀'}</span>
                <div>
                  <h4 className="font-bold text-emerald-900">{selectedLevel.name}</h4>
                  <p className="text-sm text-emerald-700 mt-1">{selectedLevel.story}</p>
                  <div className="mt-2 flex gap-2 text-xs">
                    <span className="bg-emerald-200 text-emerald-800 px-2 py-1 rounded-full font-medium">
                      HP ×{selectedLevel.hpMultiplier}
                    </span>
                    <span className="bg-emerald-200 text-emerald-800 px-2 py-1 rounded-full font-medium">
                      ATK ×{selectedLevel.attackMultiplier}
                    </span>
                  </div>
                </div>
              </div>
            </div>



          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-gray-700">Pokémon obligatoires (optionnel, séparés par virgules)</span>
            <input 
               type="text"
               placeholder="Ex: Pikachu, Charizard"
               value={mustInclude}
               onChange={e => setMustInclude(e.target.value)}
               className="px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none"
            />
          </label>
          </div>
            
          <button 
            onClick={handleBuild} 
            disabled={loading}
            className="w-full px-6 py-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-emerald-500/30 flex items-center justify-center text-lg"
          >
            {loading ? (
             <>
               <span className="animate-spin mr-2">🔄</span> Construction...
             </>
            ) : '🚀 Construire l\'Équipe'}
          </button>
          
          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}
          
          {result && (
            <div className="space-y-4">
              {/* Team Suggestion Header */}
              <div className="p-3 bg-emerald-100 border border-emerald-300 rounded-xl">
                <h3 className="font-bold text-emerald-900 text-center">
                  ✨ Équipe suggérée (Niveau {result.level})
                </h3>
              </div>
              
              {/* Justification Section */}
              <div className="bg-blue-50 rounded-xl border border-blue-200 overflow-hidden">
                <div className="p-3 bg-blue-100 border-b border-blue-200 font-semibold text-blue-900 flex items-center gap-2">
                  <span>💡</span> Pourquoi cette équipe?
                </div>
                <div className="p-4 whitespace-pre-wrap text-sm text-blue-800 leading-relaxed max-h-64 overflow-y-auto">
                  {result.team}
                </div>
              </div>
              
              {/* Apply Team Button */}
              <button 
                onClick={() => handleApplyTeam(result.team)}
                className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-green-500/30 flex items-center justify-center text-lg"
              >
                <span className="mr-2">✅</span> Utiliser cette équipe
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Helper to extract pokemon names from AI text... basic heuristic
function extractPokemonNames(text: string): string[] {
    // Basic regex to find potential pokemon names or list items
    // Assuming simple list format for now like "1. Pikachu\n2. Charizard" or "Pikachu, Charizard"
    // This is fragile but better than nothing for a demo.
    // A better approach would be to ask the AI to return JSON.
    
    // Split by comma or newline
    const tokens = text.split(/,|\n/).map(s => s.trim());
    
    // Filter out common words or empty strings
    // In a real app, we would match against `allPokemon` names.
    return tokens.filter(t => t.length > 3 && !t.includes("Team") && !t.includes("Level"));
} 
