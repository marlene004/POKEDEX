"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getPokemonDetail, getEvolutionChain, PokemonDetail } from "@/lib/pokeapi";
import { TYPE_BADGE_COLORS, TYPE_COLORS } from "@/lib/pokemon-types";

function StatBar({ label, value, max = 255, color = "bg-blue-500" }: { label: string; value: number; max?: number; color?: string }) {
  const percentage = Math.min(100, (value / max) * 100);
  return (
    <div className="flex items-center gap-4 mb-2">
      <div className="w-20 text-sm font-semibold text-slate-300 capitalize">{label}</div>
      <div className="flex-1 h-3 bg-slate-700 rounded-full overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-1000 ${color}`} 
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="w-8 text-right text-sm font-bold text-white">{value}</div>
    </div>
  );
}

function EvolutionNode({ speciesUrl, currentName }: { speciesUrl: string; currentName: string }) {
   const [species, setSpecies] = useState<any>(null);
   const [img, setImg] = useState<string>("");
   
   useEffect(() => {
     let mounted = true;
     // Fetch species data to get name and ID logic
     fetch(speciesUrl).then(r => r.json()).then(async s => {
        if(!mounted) return;
        setSpecies(s);
        // fetch detail for sprite
        try {
            const d = await getPokemonDetail(s.name);
            setImg(d.sprites.front_default);
        } catch {}
     });
     return () => { mounted = false; };
   }, [speciesUrl]);

   if (!species) return <div className="w-24 h-24 bg-white/5 rounded-full animate-pulse" />;

   const id = species.id;
   
   return (
     <Link href={`/pokedex/${species.name}`} className={`flex flex-col items-center p-4 rounded-xl transition hover:bg-white/10 ${species.name === currentName ? "ring-2 ring-blue-500 bg-white/5" : ""}`}>
        {img ? (
          <img src={img} alt={species.name} className="w-20 h-20 object-contain rendering-pixelated" />
        ) : (
          <div className="w-20 h-20 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-white/10 border-t-white/40 rounded-full animate-spin" />
          </div>
        )}
        <span className="capitalize font-medium text-slate-200 mt-2">{species.name}</span>
     </Link>
   );
}

function traverseEvolutionChain(chain: any, list: any[] = []) {
   list.push(chain.species);
   if (chain.evolves_to && chain.evolves_to.length > 0) {
      // Handle branching? For simplicity, we just take the first path or map all?
      // Let's just map all next steps.
      // But typically it's a linear chain for UI simplicity unless we build a tree.
      // Let's just take the first child for linear view, or special case branching later.
      // For now, linearize the first path.
      traverseEvolutionChain(chain.evolves_to[0], list);
   }
   return list;
}

export default function PokemonDetailPage() {
  const params = useParams();
  const name = params.name as string;
  const [pokemon, setPokemon] = useState<PokemonDetail | null>(null);
  const [evolutionChain, setEvolutionChain] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isInTeam, setIsInTeam] = useState(false);

  useEffect(() => {
    const team = JSON.parse(localStorage.getItem("my-pokemon-team") || "[]");
    setIsInTeam(team.some((p: any) => p.name === name));
  }, [name]);

  const toggleTeam = () => {
    const team = JSON.parse(localStorage.getItem("my-pokemon-team") || "[]");
    if (isInTeam) {
        const newTeam = team.filter((p: any) => p.name !== name);
        localStorage.setItem("my-pokemon-team", JSON.stringify(newTeam));
        setIsInTeam(false);
    } else {
        if (team.length >= 6) {
            alert("Votre équipe est déjà complète (max 6) !");
            return;
        }
        const newTeam = [...team, { name: pokemon?.name, url: `https://pokeapi.co/api/v2/pokemon/${pokemon?.id}/` }];
        localStorage.setItem("my-pokemon-team", JSON.stringify(newTeam));
        setIsInTeam(true);
    }
  };

  useEffect(() => {
      setLoading(true);
      setEvolutionChain([]);
      getPokemonDetail(name).then(async (data) => {
          setPokemon(data);
          // Fetch species to get evolution chain URL
          const speciesRes = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${data.id}/`);
          const speciesData = await speciesRes.json();
          if (speciesData.evolution_chain?.url) {
              const chainData = await getEvolutionChain(speciesData.evolution_chain.url);
              const flatChain = traverseEvolutionChain(chainData.chain);
              setEvolutionChain(flatChain);
          }
      }).catch(console.error).finally(() => setLoading(false));
  }, [name]);

  if (loading || !pokemon) {
      return (
          <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
              <div className="animate-spin text-4xl">⚔️</div>
          </div>
      );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-white pb-20 selection:bg-blue-500/30 overflow-x-hidden">
       {/* Extreme Immersion Header */}
       <div className={`relative h-[50vh] w-full flex items-center justify-center transition-colors duration-700 ${TYPE_COLORS[pokemon.types[0].type.name] || "bg-slate-700"}`}>
          {/* Animated Background Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/0 via-black/20 to-[#020617]" />
          
          <div className="absolute top-8 left-8 z-50">
            <Link href="/pokedex" className="group flex items-center gap-3 px-6 py-3 bg-black/40 hover:bg-black/60 backdrop-blur-xl rounded-full border border-white/10 transition-all active:scale-95 text-white font-bold">
              <span className="transform group-hover:-translate-x-1 transition-transform">←</span>
              POKÉDEX
            </Link>
          </div>
          
          {/* Large Background Name */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center select-none pointer-events-none opacity-10">
            <h1 className="text-[20vw] font-black uppercase tracking-tighter italic leading-none">
              {pokemon.name}
            </h1>
          </div>

          <div className="relative z-10 animate-float">
            <img 
              src={pokemon.sprites.other["official-artwork"].front_default || pokemon.sprites.front_default} 
              alt={pokemon.name}
              className="w-64 h-64 sm:w-80 sm:h-80 object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
            />
          </div>
       </div>
 
       <div className="max-w-5xl mx-auto px-4 -mt-20 relative z-20">
          <div className="flex justify-center sm:justify-end mb-8">
             <button 
                onClick={toggleTeam}
                className={`group flex items-center gap-3 px-8 py-4 rounded-full font-black text-lg shadow-2xl transition-all transform active:scale-95 border-2 ${
                    isInTeam 
                    ? "bg-red-500/20 border-red-500 text-red-100 hover:bg-red-500/30" 
                    : "bg-blue-600/20 border-blue-500 text-blue-100 hover:bg-blue-600/30"
                }`}
             >
                <span className="text-2xl group-hover:rotate-12 transition-transform">{isInTeam ? "✖" : "✚"}</span>
                {isInTeam ? "RETIER DE L'ÉQUIPE" : "AJOUTER À L'ÉQUIPE"}
             </button>
          </div>
          
          <div className="bg-white/5 backdrop-blur-2xl rounded-[2.5rem] p-8 sm:p-12 shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/10">
              <div className="text-center mb-12">
                  <div className="flex justify-center gap-3 mb-4">
                      {pokemon.types.map(t => (
                          <span key={t.type.name} className={`px-6 py-1.5 rounded-full text-xs font-black uppercase tracking-[0.2em] shadow-lg border border-white/10 ${TYPE_BADGE_COLORS[t.type.name]}`}>
                              {t.type.name}
                          </span>
                      ))}
                  </div>
                  <h2 className="text-6xl font-black capitalize tracking-tighter bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent italic">
                    {pokemon.name}
                  </h2>
              </div>
 
              <div className="grid lg:grid-cols-2 gap-16">
                  {/* Stats Section */}
                  <div className="space-y-8">
                      <div>
                        <h3 className="text-2xl font-black tracking-widest text-white/40 mb-6 uppercase">Statistiques</h3>
                        <div className="space-y-4">
                            <StatBar label="PV" value={pokemon.stats[0].base_stat} color="bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]" />
                            <StatBar label="Attaque" value={pokemon.stats[1].base_stat} color="bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.5)]" />
                            <StatBar label="Défense" value={pokemon.stats[2].base_stat} color="bg-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.5)]" />
                            <StatBar label="Att. Spé" value={pokemon.stats[3].base_stat} color="bg-blue-400 shadow-[0_0_15px_rgba(96,165,250,0.5)]" />
                            <StatBar label="Déf. Spé" value={pokemon.stats[4].base_stat} color="bg-indigo-400 shadow-[0_0_15px_rgba(129,140,248,0.5)]" />
                            <StatBar label="Vitesse" value={pokemon.stats[5].base_stat} color="bg-pink-400 shadow-[0_0_15px_rgba(244,114,182,0.5)]" />
                        </div>
                      </div>
                  </div>
 
                  {/* Info & Evolutions */}
                  <div className="space-y-12">
                      <div>
                        <h3 className="text-2xl font-black tracking-widest text-white/40 mb-6 uppercase">Informations</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white/5 p-6 rounded-3xl border border-white/5 text-center group hover:bg-white/10 transition-colors">
                                <div className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">Poids</div>
                                <div className="text-3xl font-black italic">{pokemon.weight / 10} <span className="text-sm font-bold opacity-40">kg</span></div>
                            </div>
                            <div className="bg-white/5 p-6 rounded-3xl border border-white/5 text-center group hover:bg-white/10 transition-colors">
                                <div className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">Taille</div>
                                <div className="text-3xl font-black italic">{pokemon.height / 10} <span className="text-sm font-bold opacity-40">m</span></div>
                            </div>
                        </div>
                      </div>
 
                      {evolutionChain.length > 0 && (
                          <div className="pt-4">
                              <h3 className="text-2xl font-black tracking-widest text-white/40 mb-8 uppercase">Lignée d'évolution</h3>
                              <div className="relative">
                                  {/* Connector Line */}
                                  <div className="absolute top-1/2 left-8 right-8 h-0.5 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-y-1/2 hidden sm:block" />
                                  
                                  <div className="flex items-center justify-between gap-4 relative z-10 flex-wrap sm:flex-nowrap">
                                      {evolutionChain.map((node, i) => (
                                          <React.Fragment key={node.name}>
                                              <EvolutionNode speciesUrl={node.url} currentName={name} />
                                              {i < evolutionChain.length - 1 && (
                                                  <div className="text-white/20 text-xl font-black hidden sm:block">→</div>
                                              )}
                                          </React.Fragment>
                                      ))}
                                  </div>
                              </div>
                          </div>
                      )}
                  </div>
              </div>
          </div>
       </div>
    </div>
  );
}
