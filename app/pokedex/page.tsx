"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { getPokemonList, getPokemonDetail, PokemonDetail, PokemonListResult } from "@/lib/pokeapi";
import { TYPE_BADGE_COLORS } from "@/lib/pokemon-types";

// Component for a single card
function PokemonCard({ name, url }: { name: string; url: string }) {
  const [data, setData] = useState<PokemonDetail | null>(null);
  const id = url.split("/").filter(Boolean).pop();

  useEffect(() => {
    getPokemonDetail(name).then(setData).catch(console.error);
  }, [name]);

  const spriteUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;

  return (
    <Link 
      href={`/pokedex/${name}`} 
      className="group relative bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 hover:bg-white/10 transition-all duration-300 cursor-pointer overflow-hidden hover:scale-[1.03] hover:shadow-[0_0_20px_rgba(59,130,246,0.2)]"
    >
      {/* Holographic BG effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="absolute top-3 right-4 text-white/10 font-black text-2xl tracking-tighter italic">
        #{String(id).padStart(3, "0")}
      </div>
      
      <div className="flex flex-col items-center relative z-10">
        <div className="w-28 h-28 relative mb-3 transform group-hover:rotate-12 transition-transform duration-500">
           <img 
             src={data?.sprites.front_default || spriteUrl} 
             alt={name}
             className="w-full h-full object-contain filter drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]"
             loading="lazy"
           />
        </div>
        
        <h3 className="capitalize text-white font-extrabold text-xl mb-2 tracking-tight">{name}</h3>
        
        <div className="flex gap-1.5">
          {data ? (
            data.types.map((t) => (
              <span 
                key={t.type.name} 
                className={`text-[10px] px-3 py-1 rounded-full text-white font-bold uppercase tracking-wider shadow-sm ${TYPE_BADGE_COLORS[t.type.name] || "bg-gray-500"}`}
              >
                {t.type.name}
              </span>
            ))
          ) : (
            <div className="h-5 w-16 bg-white/10 rounded-full animate-pulse" />
          )}
        </div>
      </div>
    </Link>
  );
}

export default function PokedexPage() {
  const [pokemonList, setPokemonList] = useState<PokemonListResult[]>([]);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const loadMore = async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const data = await getPokemonList(offset);
      setPokemonList((prev) => {
        const newPokemon = data.results.filter(
          (p) => !prev.some((existing) => existing.name === p.name)
        );
        return [...prev, ...newPokemon];
      });
      setOffset((prev) => prev + data.results.length);
      if (!data.results.length) setHasMore(false);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    loadMore();
  }, []);

  return (
    <div className="min-h-screen bg-[#020617] text-white pb-20 selection:bg-blue-500/30">
      <header className="sticky top-0 z-50 bg-[#020617]/80 backdrop-blur-xl border-b border-white/5 px-6 py-5 shadow-2xl">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
             <Link href="/" className="group flex items-center gap-2 text-slate-400 hover:text-white transition-colors font-semibold">
               <span className="p-2 bg-white/5 rounded-lg group-hover:bg-white/10 transition-colors">←</span>
               Retour
             </Link>
             <h1 className="text-3xl font-black bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent italic tracking-tighter">
               POKÉDEX
             </h1>
          </div>
          <div className="hidden sm:flex items-center gap-3 px-4 py-1.5 bg-white/5 rounded-full border border-white/5 text-slate-400 text-sm font-bold">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            {pokemonList.length} FORMES DÉCOUVERTES
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {pokemonList.map((p) => (
             /* Key needs to be unique. API sometimes returns duplicates if pages shift, so we rely on URL/Name */
             <PokemonCard key={p.name} name={p.name} url={p.url} />
          ))}
        </div>
        
        <div className="mt-12 flex justify-center">
          {loading ? (
            <div className="w-8 h-8 border-4 border-white/20 border-t-blue-500 rounded-full animate-spin" />
          ) : hasMore ? (
             <button 
               onClick={loadMore}
               className="px-6 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full transition"
             >
               Charger plus
             </button>
          ) : (
            <div className="text-slate-500">Tous les Pokémon ont été chargés !</div>
          )}
        </div>
      </main>
    </div>
  );
}
