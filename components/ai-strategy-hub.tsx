
"use client";

import { useState } from "react";
import { Pokemon } from "@/lib/pokemon-types";

interface AIStrategyHubProps {
  allPokemon: Pokemon[];
  userTeam: Pokemon[];
  enemyTeam?: Pokemon[]; // Optional, for context
  onClose?: () => void;
}

type AIView = "menu" | "analyze" | "build" | "simulate" | "optimize" | "summary";

export function AIStrategyHub({ allPokemon, userTeam, enemyTeam, onClose }: AIStrategyHubProps) {
  const [view, setView] = useState<AIView>("menu");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  // --- ACTIONS ---

  const handleAnalyze = async () => {
    if (userTeam.length === 0) return alert("Veuillez d'abord sélectionner une équipe !");
    setLoading(true);
    setView("analyze");
    try {
      // Analyze the first pokemon of the team for demo
      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        body: JSON.stringify({ pokemon: userTeam[0] }),
      });
      const data = await res.json();
      setResult(data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleBuildTeam = async (style: "offensive" | "defensive" | "balanced") => {
    setLoading(true);
    setView("build");
    try {
      const res = await fetch("/api/ai/build-team", {
        method: "POST",
        body: JSON.stringify({ level: 3, style, candidates: allPokemon.slice(0, 50) }), // Mock candidates
      });
      const data = await res.json();
      setResult(data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleSimulate = async () => {
    if (!enemyTeam) return alert("Pas d'équipe adverse définie !");
    setLoading(true);
    setView("simulate");
    try {
      const res = await fetch("/api/ai/simulate", {
        method: "POST",
        body: JSON.stringify({ teamA: userTeam, teamB: enemyTeam }),
      });
      const data = await res.json();
      setResult(data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleOptimize = async () => {
    if (!enemyTeam) return alert("Pas d'équipe adverse connue !");
    setLoading(true);
    setView("optimize");
    try {
        // Mock candidates to supply to the AI
      const res = await fetch("/api/ai/optimize", {
        method: "POST",
        body: JSON.stringify({ lostTeam: userTeam, enemyTeam: enemyTeam, candidates: allPokemon.slice(0, 20) }),
      });
      const data = await res.json();
      setResult(data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  // --- RENDERERS ---

  const renderMenu = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <button onClick={handleAnalyze} className="p-6 bg-blue-600/20 border border-blue-500/50 rounded-xl hover:bg-blue-600/40 transition text-left group">
        <div className="text-2xl mb-2 group-hover:scale-110 transition-transform w-fit">🧪</div>
        <div className="font-bold text-blue-300">Analyser un Pokémon</div>
        <div className="text-xs text-blue-200/60 mt-1">Forces, faiblesses et rôle stratégique</div>
      </button>

      <button onClick={() => handleBuildTeam("balanced")} className="p-6 bg-emerald-600/20 border border-emerald-500/50 rounded-xl hover:bg-emerald-600/40 transition text-left group">
        <div className="text-2xl mb-2 group-hover:scale-110 transition-transform w-fit">🛠</div>
        <div className="font-bold text-emerald-300">Générer une Équipe</div>
        <div className="text-xs text-emerald-200/60 mt-1">Création procdurale basée sur le style</div>
      </button>

      <button onClick={handleSimulate} className="p-6 bg-purple-600/20 border border-purple-500/50 rounded-xl hover:bg-purple-600/40 transition text-left group">
        <div className="text-2xl mb-2 group-hover:scale-110 transition-transform w-fit">⚔️</div>
        <div className="font-bold text-purple-300">Simuler le Combat</div>
        <div className="text-xs text-purple-200/60 mt-1">Prédiction IA du résultat (Monte Carlo simplifi)</div>
      </button>

      {enemyTeam && (
          <button onClick={handleOptimize} className="p-6 bg-rose-600/20 border border-rose-500/50 rounded-xl hover:bg-rose-600/40 transition text-left group">
            <div className="text-2xl mb-2 group-hover:scale-110 transition-transform w-fit">📈</div>
            <div className="font-bold text-rose-300">Optimiser (Besoin d'aide ?)</div>
            <div className="text-xs text-rose-200/60 mt-1">Analyse post-défaite et contre-mesures</div>
          </button>
      )}
    </div>
  );

  const renderResult = () => {
    if (loading) return (
        <div className="flex flex-col items-center justify-center p-12 gap-4">
            <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
            <div className="text-cyan-400 font-mono animate-pulse">
                [ORCHESTRATOR] Analyzing complexity...<br/>
                [ROUTING] Activating Multi-Agent Core...
            </div>
        </div>
    );
    if (!result) return null;

    // Extract Orchestrator Meta if present
    const meta = result._orchestrator;
    const { _orchestrator, ...cleanResult } = result;

    return (
      <div className="bg-black/40 rounded-xl border border-white/10 overflow-hidden flex flex-col max-h-[60vh]">
        {/* ORCHESTRATOR LOGS - ACADEMIC VISUALIZATION */}
        {meta && (
            <div className="bg-slate-950 border-b border-white/10 p-3 text-[10px] font-mono text-slate-400 flex flex-col gap-1">
                <div className="flex justify-between">
                    <span className="text-purple-400">⚡ ORCHESTRATOR DECISION:</span>
                    <span className={meta.complexity === "COMPLEX" ? "text-orange-400" : "text-green-400"}>{meta.complexity} TASK</span>
                </div>
                <div>➜ Delegated to: <span className="text-cyan-400">{meta.agent}</span></div>
                <div>➜ Latency: {meta.latency}</div>
            </div>
        )}

        <div className="p-4 overflow-y-auto">
            <pre className="text-xs sm:text-sm font-mono text-emerald-400 whitespace-pre-wrap">
            {JSON.stringify(cleanResult, null, 2)}
            </pre>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-[#0f172a] border border-white/10 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-fade-in-up">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-gradient-to-r from-slate-900 to-slate-800">
          <div>
            <h2 className="text-2xl font-black italic tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
              CENTRE STRATÉGIQUE <span className="text-white/20">V.2</span>
            </h2>
            <p className="text-xs text-slate-400 font-mono mt-1">ORCHESTRATOR :: MULTI-AGENT SYSTEM :: ONLINE</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition">❌</button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {view === "menu" ? renderMenu() : (
            <div className="flex flex-col h-full">
              <div className="mb-4 flex items-center gap-2">
                <button onClick={() => { setView("menu"); setResult(null); }} className="text-xs px-3 py-1 bg-white/5 rounded-full hover:bg-white/10">
                  ← Retour au Hub
                </button>
                <div className="h-px bg-white/10 flex-1" />
                <span className="text-xs font-mono text-cyan-500 uppercase">{view} AGENT ACTIVE</span>
              </div>
              {renderResult()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
