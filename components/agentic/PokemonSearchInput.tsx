
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Pokemon } from '@/lib/pokemon-types';

interface PokemonSearchInputProps {
  allPokemon: Pokemon[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
}

export function PokemonSearchInput({ allPokemon, value, onChange, placeholder, autoFocus }: PokemonSearchInputProps) {
  const [searchTerm, setSearchTerm] = useState(value);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSearchTerm(value);
  }, [value]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredPokemon = useMemo(() => {
    if (!searchTerm) return [];
    return allPokemon.filter(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    ).slice(0, 5);
  }, [searchTerm, allPokemon]);

  const handleSelect = (name: string) => {
    setSearchTerm(name);
    onChange(name);
    setIsOpen(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchTerm(val);
    onChange(val);
    setIsOpen(true);
  };

  return (
    <div className="relative w-full" ref={wrapperRef}>
      <input 
        type="text"
        placeholder={placeholder || "Rechercher un Pokémon..."}
        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all font-medium"
        value={searchTerm}
        onChange={handleChange}
        onFocus={() => setIsOpen(true)}
        autoFocus={autoFocus}
      />
      
      {isOpen && searchTerm && filteredPokemon.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-white border border-gray-100 rounded-xl shadow-xl mt-2 z-50 overflow-hidden max-h-60 overflow-y-auto">
            {filteredPokemon.map(p => (
                <button
                    key={p.id}
                    className="w-full text-left px-4 py-3 hover:bg-blue-50 flex items-center gap-3 transition-colors border-b border-gray-50 last:border-0"
                    onClick={() => handleSelect(p.name)}
                >
                    {p.sprite && <img src={p.sprite} alt={p.name} className="w-8 h-8 object-contain" />}
                    <span className="font-medium text-gray-700 capitalize">{p.name}</span>
                </button>
            ))}
        </div>
      )}
    </div>
  );
}
