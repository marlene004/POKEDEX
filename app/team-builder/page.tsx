"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { getPokemonList, PokemonListResult } from "@/lib/pokeapi";
import { TYPE_BADGE_COLORS } from "@/lib/pokemon-types";

// Minimized card for builder
function BuilderCard({ name, isSelected, onToggle }: { name: string; isSelected: boolean; onToggle: () => void }) {
  return (
    <div 
        onClick={onToggle}
        className={`relative p-4 rounded-2xl border transition-all duration-300 cursor-pointer flex flex-col items-center group
        ${isSelected 
            ? "bg-blue-600/20 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.3)] scale-[1.02]" 
            : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
        }
    `}>
        <div className="w-20 h-20 transform group-hover:scale-110 transition-transform duration-500">
             <img 
               src={`https://img.pokemondb.net/sprites/home/normal/${name}.png`} 
               alt={name}
               className="w-full h-full object-contain filter drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]"
               loading="lazy"
               onError={(e) => (e.currentTarget.style.display = 'none')}
             />
        </div>
        <span className="capitalize text-xs font-black text-slate-200 mt-3 tracking-widest">{name}</span>
        
        {isSelected && (
            <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold shadow-lg">
                ✓
            </div>
        )}
    </div>
  );
}

export default function TeamBuilderPage() {
  const [pokemonList, setPokemonList] = useState<PokemonListResult[]>([]);
  const [team, setTeam] = useState<PokemonListResult[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Fetch all (or a lot) to allow filtering? 
    // PokéAPI generic search is hard without fetching all names.
    // We'll fetch first 151 (Gen 1) or more for demo.
    // Let's fetch 1000 to be safe for "search".
    getPokemonList(0).then(data => {
         // This getPokemonList is paginated (limit 50 by default in my lib).
         // I should override or loop.
         // Let's just fetch 151 for now to be fast and responsive.
         // Or update lib to allow limit param.
         // I'll make a custom fetch here for 151.
         fetch("https://pokeapi.co/api/v2/pokemon?limit=151").then(r => r.json()).then(d => {
             setPokemonList(d.results);
             setLoading(false);
         });
    });
    
    // Load team
    const saved = localStorage.getItem("my-pokemon-team");
    if (saved) {
        setTeam(JSON.parse(saved));
    }
  }, []);

  const togglePokemon = (p: PokemonListResult) => {
    const isSelected = team.some(m => m.name === p.name);
    if (isSelected) {
        const newTeam = team.filter(m => m.name !== p.name);
        setTeam(newTeam);
        localStorage.setItem("my-pokemon-team", JSON.stringify(newTeam));
    } else {
        if (team.length >= 6) return; // Max 6
        const newTeam = [...team, p];
        setTeam(newTeam);
        localStorage.setItem("my-pokemon-team", JSON.stringify(newTeam));
    }
  };

  const filtered = pokemonList.filter(p => p.name.includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#020617] text-white pb-20 flex flex-col selection:bg-blue-500/30">
       <header className="bg-[#0f172a]/80 backdrop-blur-xl border-b border-white/5 p-6 sticky top-0 z-40 shadow-2xl">
          <div className="max-w-6xl mx-auto">
             <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-6">
                    <Link href="/" className="group flex items-center gap-2 text-slate-400 hover:text-white transition-colors font-semibold">
                        <span className="p-2 bg-white/5 rounded-lg group-hover:bg-white/10 transition-colors">←</span>
                        ACCUEIL
                    </Link>
                    <h1 className="text-2xl font-black tracking-tighter italic bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent uppercase">Éditeur d'Équipe</h1>
                </div>
                <div className="px-4 py-1.5 bg-blue-500/10 rounded-full border border-blue-500/20 text-blue-400 text-sm font-black tracking-widest">
                    {team.length} / 6 MEMBRES
                </div>
             </div>
             
             {/* Team Preview Bar */}
             <div className="flex gap-3 h-24 mb-6 overflow-x-auto p-1 scrollbar-hide">
                {Array.from({ length: 6 }).map((_, i) => {
                    const member = team[i];
                    return (
                        <div key={i} className={`w-20 h-20 rounded-2xl flex items-center justify-center relative flex-shrink-0 transition-all duration-500 border-2 ${member ? "bg-blue-600/20 border-blue-500/50 shadow-lg" : "bg-white/5 border-dashed border-white/10"}`}>
                            {member ? (
                                <>
                                    <img 
                                        src={`https://img.pokemondb.net/sprites/home/normal/${member.name}.png`} 
                                        className="w-16 h-16 object-contain filter drop-shadow-md animate-float" 
                                    />
                                    <button 
                                        onClick={() => togglePokemon(member)}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 border-2 border-[#0f172a] shadow-lg transition-transform hover:scale-110 active:scale-90"
                                    >
                                        ×
                                    </button>
                                </>
                            ) : (
                                <span className="text-white/5 text-3xl font-black italic">{i + 1}</span>
                            )}
                        </div>
                    );
                })}
             </div>
             
             <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <span className="text-slate-500 font-bold">🔍</span>
                </div>
                <input 
                  type="text" 
                  placeholder="RECHERCHER UN POKÉMON..." 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-slate-600 font-bold tracking-wider"
                  onChange={(e) => setSearch(e.target.value)}
                />
             </div>
          </div>
       </header>

       <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
          {loading ? (
             <div className="flex justify-center p-12">
                 <div className="animate-spin text-4xl">◎</div>
             </div>
          ) : (
             <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                 {filtered.map(p => (
                     <BuilderCard 
                        key={p.name} 
                        name={p.name} 
                        isSelected={team.some(m => m.name === p.name)}
                        onToggle={() => togglePokemon(p)}
                     />
                 ))}
             </div>
          )}
       </main>
    </div>
  );
}
