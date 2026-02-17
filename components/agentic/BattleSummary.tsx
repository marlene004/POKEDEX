"use client";

import React, { useState, useEffect } from 'react';
import { agentAPI } from '@/lib/agent-api';
import { getTTSManager } from '@/lib/tts-utils';

interface BattleSummaryProps {
  result: any;
  onClose: () => void;
}

export function BattleSummary({ result, onClose }: BattleSummaryProps) {
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  
  const tts = getTTSManager();
  
  const analyzeBattle = async () => {
    if (!result || !result.playerTeam || !result.enemyTeam) {
      setError("Données de combat incomplètes");
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      console.log("🔍 Calling battle analysis API...");
      
      const analysisResult = await agentAPI.analyzeBattle(result, 60000); // 60s timeout
      
      console.log("✅ Analysis received:", analysisResult);
      setAnalysis(analysisResult);
    } catch (err: any) {
      console.error("❌ Analysis error:", err);
      setError(err.message || "Erreur lors de l'analyse");
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    // Appeler l'API d'analyse au montage
    analyzeBattle();
    
    // Cleanup TTS on unmount
    return () => {
      tts.stop();
    };
  }, []);
  
  const handleSpeak = () => {
    if (!analysis?.narrative?.tts_text) return;
    
    if (isSpeaking && !isPaused) {
      // Pause
      tts.pause();
      setIsPaused(true);
    } else if (isPaused) {
      // Resume
      tts.resume();
      setIsPaused(false);
    } else {
      // Start speaking
      tts.speak(analysis.narrative.tts_text, {
        lang: 'fr-FR',
        rate: 1.0,
        pitch: 1.0
      });
      setIsSpeaking(true);
      setIsPaused(false);
      
      // Check periodically if still speaking
      const interval = setInterval(() => {
        if (!tts.isSpeaking()) {
          setIsSpeaking(false);
          setIsPaused(false);
          clearInterval(interval);
        }
      }, 500);
    }
  };
  
  const handleStopSpeaking = () => {
    tts.stop();
    setIsSpeaking(false);
    setIsPaused(false);
  };
  
  // Fallback to basic data if analysis not loaded yet
  const data = analysis?.analysis || {
    winner: result?.winner,
    team_a_win_rate: result?.team_a_win_rate || (result?.winner === 'player' ? 100 : 0),
    team_b_win_rate: result?.team_b_win_rate || (result?.winner === 'enemy' ? 100 : 0)
  };
  
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <span className="text-3xl">📊</span> Résumé du Combat
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-gray-100">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="p-6 space-y-8">
          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
              <p className="mt-4 text-gray-600 font-medium">Wait a moment please...</p>
            </div>
          )}
          
          {error && (
            <div className="space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-700">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">⚠️</span>
                  <div className="flex-1">
                    <h4 className="font-bold text-red-900 mb-2">Erreur d'analyse</h4>
                    <p className="text-sm">{error}</p>
                  </div>
                </div>
              </div>
              
              {/* Action buttons */}
              <div className="flex gap-3 justify-center">
                <button
                  onClick={analyzeBattle}
                  disabled={loading}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white font-bold rounded-xl transition-all shadow-lg flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Nouvelle tentative...</span>
                    </>
                  ) : (
                    <>
                      <span>🔄</span>
                      <span>Réessayer</span>
                    </>
                  )}
                </button>
                
                <button
                  onClick={onClose}
                  className="px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white font-bold rounded-xl transition-all shadow-lg flex items-center gap-2"
                >
                  <span>⏭️</span>
                  <span>Passer</span>
                </button>
              </div>
              
              {/* Show basic battle info even on error */}
              <div className="border-t border-gray-200 pt-6">
                <p className="text-sm text-gray-500 text-center mb-4">Informations de base du combat :</p>
                <section className="text-center">
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Vainqueur</h3>
                  <div className={`text-4xl font-black ${data.winner === 'player' ? 'text-emerald-500' : 'text-red-500'}`}>
                    {data.winner === 'player' ? '🏆 Votre Équipe' : '💀 Équipe Adverse'}
                  </div>
                </section>
              </div>
            </div>
          )}
          
          {!loading && analysis && (
            <>
              {/* Narrative Section */}
              {analysis.narrative && (
                <section className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-6 border border-purple-200">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-2xl font-black text-purple-900">
                      {analysis.narrative.title || "Combat Épique !"}
                    </h3>
                    
                    {/* TTS Controls */}
                    {tts.isSupported() && analysis.narrative.tts_text && (
                      <div className="flex gap-2">
                        <button
                          onClick={handleSpeak}
                          className={`px-4 py-2 rounded-lg font-semibold transition-all shadow-md ${
                            isSpeaking && !isPaused
                              ? 'bg-amber-500 hover:bg-amber-600 text-white'
                              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                          }`}
                        >
                          {isSpeaking && !isPaused ? '⏸️ Pause' : isPaused ? '▶️ Reprendre' : '🔊 Lire'}
                        </button>
                        {isSpeaking && (
                          <button
                            onClick={handleStopSpeaking}
                            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold transition-all shadow-md"
                          >
                            ⏹️ Stop
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="prose prose-purple max-w-none">
                    <p className="text-purple-800 leading-relaxed whitespace-pre-wrap">
                      {analysis.narrative.story}
                    </p>
                  </div>
                  
                  {analysis.narrative.key_moments && analysis.narrative.key_moments.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <h4 className="font-bold text-purple-900 text-sm uppercase tracking-wide">🌟 Moments Clés</h4>
                      <ul className="space-y-1">
                        {analysis.narrative.key_moments.map((moment: string, i: number) => (
                          <li key={i} className="text-sm text-purple-700 flex items-start gap-2">
                            <span className="text-purple-400">•</span>
                            <span>{moment}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              )}
              
              {/* Winner Section */}
              <section className="text-center">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Vainqueur</h3>
                <div className={`text-4xl font-black ${data.winner === 'player' ? 'text-emerald-500' : 'text-red-500'}`}>
                  {data.winner === 'player' ? '🏆 Votre Équipe' : '💀 Équipe Adverse'}
                </div>
                <div className="flex justify-center gap-8 mt-4 text-sm font-medium text-gray-600">
                  <div className="bg-emerald-50 px-4 py-2 rounded-lg border border-emerald-100">
                      Victoires: <span className="font-bold text-emerald-600">{data.team_a_win_rate}%</span>
                  </div>
                  <div className="bg-red-50 px-4 py-2 rounded-lg border border-red-100">
                      Défaites: <span className="font-bold text-red-600">{data.team_b_win_rate}%</span>
                  </div>
                </div>
              </section>
              
              {/* MVP Section */}
              <section>
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 border-b pb-2">🌟 Meilleurs Performeurs (MVP)</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-amber-400 to-amber-500 p-5 rounded-xl text-white shadow-lg">
                    <h4 className="text-amber-100 text-xs font-bold uppercase mb-2">Votre Équipe</h4>
                    <div className="text-2xl font-bold mb-1">{data.mvp_player?.name || "N/A"}</div>
                    <div className="text-sm opacity-90 mb-2">
                       {/* @ts-ignore */}
                      {data.mvp_player?.kos !== undefined && `KOs: ${data.mvp_player.kos}`}
                       {/* @ts-ignore */}
                      {data.mvp_player?.dps !== undefined && ` • DPS: ${data.mvp_player.dps}`}
                    </div>
                    <div className="text-xs italic bg-white/20 p-2 rounded">{data.mvp_player?.reasoning || "Performeur exceptionnel"}</div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-amber-400 to-amber-500 p-5 rounded-xl text-white shadow-lg">
                    <h4 className="text-amber-100 text-xs font-bold uppercase mb-2">Équipe Adverse</h4>
                    <div className="text-2xl font-bold mb-1">{data.mvp_enemy?.name || "N/A"}</div>
                    <div className="text-sm opacity-90 mb-2">
                       {/* @ts-ignore */}
                      {data.mvp_enemy?.kos !== undefined && `KOs: ${data.mvp_enemy.kos}`}
                       {/* @ts-ignore */}
                      {data.mvp_enemy?.dps !== undefined && ` • DPS: ${data.mvp_enemy.dps}`}
                    </div>
                    <div className="text-xs italic bg-white/20 p-2 rounded">{data.mvp_enemy?.reasoning || "Performeur exceptionnel"}</div>
                  </div>
                </div>
              </section>
              
              {/* Worst Section */}
              <section>
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 border-b pb-2">⚠️ Sous-Performeurs</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-red-500 to-red-600 p-5 rounded-xl text-white shadow-lg">
                    <h4 className="text-red-100 text-xs font-bold uppercase mb-2">Votre Équipe</h4>
                    <div className="text-2xl font-bold mb-1">{data.worst_player?.name || "N/A"}</div>
                    <div className="text-sm opacity-90 mb-2">
                       {/* @ts-ignore */}
                      {data.worst_player?.death_rate !== undefined && `Taux de mort: ${data.worst_player.death_rate}%`}
                    </div>
                    <div className="text-xs italic bg-white/20 p-2 rounded">{data.worst_player?.reasoning || "Point faible identifié"}</div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-red-500 to-red-600 p-5 rounded-xl text-white shadow-lg">
                    <h4 className="text-red-100 text-xs font-bold uppercase mb-2">Équipe Adverse</h4>
                    <div className="text-2xl font-bold mb-1">{data.worst_enemy?.name || "N/A"}</div>
                    <div className="text-sm opacity-90 mb-2">
                       {/* @ts-ignore */}
                      {data.worst_enemy?.death_rate !== undefined && `Taux de mort: ${data.worst_enemy.death_rate}%`}
                    </div>
                    <div className="text-xs italic bg-white/20 p-2 rounded">{data.worst_enemy?.reasoning || "Point faible identifié"}</div>
                  </div>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
