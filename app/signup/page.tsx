"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (formData.password.length < 4) {
      setError("Le mot de passe est trop court.");
      return;
    }

    setLoading(true);
    try {
      await signup(formData.username, formData.email, formData.password);
      router.push("/");
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1613771404784-3a5686aa2be3')] bg-cover bg-center flex items-center justify-center p-4 relative">
      <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" />
      
      <div className="relative w-full max-w-md bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl shadow-2xl p-8 text-white animate-in fade-in zoom-in duration-500">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-2">
            Inscription
          </h1>
          <p className="text-slate-300">Rejoins l'élite des dresseurs Pokémon</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Nom de dresseur
            </label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 rounded-lg bg-black/20 border border-white/10 focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none transition"
              placeholder="ex: Red"
              value={formData.username}
              onChange={(e) => setFormData({...formData, username: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              className="w-full px-4 py-2 rounded-lg bg-black/20 border border-white/10 focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none transition"
              placeholder="ex: red@palette.com"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Mot de passe
              </label>
              <input
                type="password"
                required
                className="w-full px-4 py-2 rounded-lg bg-black/20 border border-white/10 focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none transition"
                placeholder="••••••"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Confirmation
              </label>
              <input
                type="password"
                required
                className="w-full px-4 py-2 rounded-lg bg-black/20 border border-white/10 focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none transition"
                placeholder="••••••"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded bg-red-500/20 border border-red-500/50 text-red-200 text-sm text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-lg shadow-lg transform transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
          >
            {loading ? "Création en cours..." : "Commencer l'aventure"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-400">
          Déjà un compte ?{" "}
          <Link href="/login" className="text-blue-400 hover:text-blue-300 font-medium">
            Se connecter
          </Link>
        </div>
      </div>
    </div>
  );
}
