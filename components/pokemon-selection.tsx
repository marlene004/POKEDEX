"use client";

import { Pokemon, TYPE_BADGE_COLORS } from "@/lib/pokemon-types";
import { audioManager } from "@/lib/audio-manager";

interface PokemonSelectionProps {
  allPokemon: Pokemon[];
  selectedPokemon: Pokemon[];
  onSelectPokemon: (pokemon: Pokemon) => void;
  onStartBattle: () => void;
  isLoading: boolean;
  mode?: 'team' | 'analysis' | 'compare' | 'team-build'; // [NEW]
}

export function PokemonSelection({
  allPokemon,
  selectedPokemon,
  onSelectPokemon,
  onStartBattle,
  isLoading,
  mode = 'team' // Default to team building
}: PokemonSelectionProps) {
  const isSelected = (pokemon: Pokemon) =>
    selectedPokemon.some((p) => p.id === pokemon.id);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-white border-t-transparent mb-4"></div>
        <p className="text-white text-xl font-semibold">Loading Pokémon...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-white text-center mb-2 drop-shadow-lg">
          {mode === 'analysis' ? 'Sélecteur de Pokémon' : 'Pokémon Battle'}
        </h1>
        <p className="text-white/80 text-center mb-8">
          {mode === 'analysis' 
            ? 'Choisissez un Pokémon à analyser' 
            : 'Select 3 Pokémon for your team'}
        </p>

        {/* Selected Team - Only show in team mode */}
        {mode === 'team' && (
          <div className="bg-white/90 backdrop-blur rounded-2xl shadow-xl p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Your Team ({selectedPokemon.length}/3)
            </h2>
            <div className="flex gap-4 min-h-[120px]">
              {selectedPokemon.map((pokemon) => (
                <div
                  key={pokemon.id}
                  className="bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl p-3 flex flex-col items-center cursor-pointer hover:scale-105 transition-transform"
                  onClick={() => {
                    audioManager.unlock();
                    audioManager.play("pokemon_select", { volume: 0.5 });
                    onSelectPokemon(pokemon);
                  }}
                >
                  <img
                    src={pokemon.sprite || "/placeholder.svg"}
                    alt={pokemon.name}
                    className="w-20 h-20"
                  />
                  <span className="text-sm font-medium capitalize text-gray-800">
                    {pokemon.name}
                  </span>
                </div>
              ))}
              {Array.from({ length: 3 - selectedPokemon.length }).map((_, i) => (
                <div
                  key={`empty-${i}`}
                  className="w-28 h-28 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center"
                >
                  <span className="text-gray-400 text-3xl">?</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pokemon Grid */}
        <div className="bg-white/90 backdrop-blur rounded-2xl shadow-xl p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Available Pokémon
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {allPokemon.map((pokemon) => (
              <div
                key={pokemon.id}
                onClick={() => {
                  audioManager.unlock();
                  audioManager.play("pokemon_select", { volume: 0.5 });
                  onSelectPokemon(pokemon);
                }}
                className={`relative bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 cursor-pointer transition-all hover:shadow-lg hover:scale-105 ${
                  isSelected(pokemon) ? "ring-4 ring-blue-500 bg-blue-50" : ""
                }`}
              >
                {isSelected(pokemon) && (
                  <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                    {selectedPokemon.findIndex((p) => p.id === pokemon.id) + 1}
                  </div>
                )}
                <img
                  src={pokemon.sprite || "/placeholder.svg"}
                  alt={pokemon.name}
                  className="w-full aspect-square object-contain"
                />
                <p className="text-center font-medium capitalize text-gray-800 mb-2">
                  {pokemon.name}
                </p>
                <div className="flex justify-center gap-1 flex-wrap">
                  {pokemon.types.map((type) => (
                    <span
                      key={type}
                      className={`text-xs px-2 py-0.5 rounded-full text-white capitalize ${TYPE_BADGE_COLORS[type] || "bg-gray-400"}`}
                    >
                      {type}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Start Button - Only show in team mode */}
        {mode === 'team' && (
          <div className="flex justify-center mt-8">
            <button
              onClick={() => {
                audioManager.unlock();
                audioManager.play("battle_start", { volume: 0.55 });
                onStartBattle();
              }}
              disabled={selectedPokemon.length !== 3}
              className={`px-8 py-4 rounded-xl text-xl font-bold transition-all shadow-lg ${
                selectedPokemon.length === 3
                  ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 hover:scale-105"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              Start Battle!
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
