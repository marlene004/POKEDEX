"use client";

import React, { useState, useEffect } from 'react';
import { agentAPI } from '@/lib/agent-api';

interface TeamOptimizerProps {
  battleResult: any;
  level: number;
  onClose: () => void;
}

export function TeamOptimizer({ battleResult, level, onClose }: TeamOptimizerProps) {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Extract player team from battle result or props.
  // Assuming battleResult has a playerTeam property or we pass it explicitly.
  // For this implementation, we'll try to guess or use a placeholder if missing.
  const playerTeam = battleResult?.playerTeam || [];

  useEffect(() => {
    if (playerTeam.length > 0) {
      handleOptimize();
    } else {
        setError("Impossible de déterminer l'équipe à optimiser.");
    }
  }, []);
  
  const handleOptimize = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await agentAPI.optimizeTeam(
        playerTeam.map((p: any) => p.name || p), // Ensure we send strings
        battleResult,
        level
      );
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Erreur lors de l'optimisation");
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
            <span className="text-3xl">⚡</span> Optimiser l'Équipe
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
          {loading && (
             <div className="flex flex-col items-center justify-center p-8 text-gray-500">
                <div className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin mb-4" />
                <p>Analyse de la défaite et recherche de solutions...</p>
             </div>
          )}
          
          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}
          
          {result && (
            <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
               <div className="p-4 bg-slate-100 border-b border-slate-200 font-semibold text-slate-700">
                  Recommandations d'Optimisation
               </div>
              <div className="p-6 whitespace-pre-wrap font-mono text-sm text-slate-600 leading-relaxed">
                {result.optimization}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
