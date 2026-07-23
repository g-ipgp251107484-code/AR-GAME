import React from 'react';
import { Animal } from '../types';
import { Sparkles, Hand } from 'lucide-react';

interface AnimalCardTrayProps {
  animals: Animal[];
  selectedAnimalId: string | null;
  hoveredAnimalId: string | null;
  onSelectAnimal: (animal: Animal) => void;
  useMouseFallback: boolean;
}

export const AnimalCardTray: React.FC<AnimalCardTrayProps> = ({
  animals,
  selectedAnimalId,
  hoveredAnimalId,
  onSelectAnimal,
  useMouseFallback
}) => {
  if (animals.length === 0) {
    return null;
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 pb-4 pt-2">
      <div className="bg-slate-900/90 backdrop-blur-xl border-2 border-amber-500/40 rounded-3xl p-3 sm:p-4 shadow-2xl relative overflow-hidden">
        {/* Header Label */}
        <div className="flex items-center justify-between mb-2.5 px-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">🦁</span>
            <h2 className="text-sm sm:text-base font-extrabold text-amber-300 tracking-wide">
              PILIH & SERET HAIWAN
            </h2>
          </div>
          <div className="text-[11px] sm:text-xs text-amber-200/80 font-medium flex items-center gap-1 bg-amber-500/20 px-2.5 py-1 rounded-full border border-amber-500/30">
            <Hand className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span>
              {useMouseFallback ? 'Klik & seret atau ketik kad haiwan' : 'Guna genggaman jari (Pinch) 🤌'}
            </span>
          </div>
        </div>

        {/* Animal Cards List */}
        <div className="flex items-center justify-center flex-wrap gap-3 sm:gap-4 max-h-[220px] overflow-y-auto p-1">
          {animals.map((animal) => {
            const isSelected = selectedAnimalId === animal.id;
            const isHovered = hoveredAnimalId === animal.id;

            return (
              <div
                key={animal.id}
                data-animal-id={animal.id}
                onClick={() => onSelectAnimal(animal)}
                className={`relative group cursor-pointer rounded-2xl p-3 border-2 transition-all duration-300 flex flex-col items-center justify-between min-w-[100px] sm:min-w-[125px] select-none ${
                  isSelected
                    ? 'bg-amber-500 border-yellow-200 scale-110 shadow-[0_0_25px_rgba(245,158,11,0.8)] z-30 -translate-y-2 ring-4 ring-yellow-300'
                    : isHovered
                    ? 'bg-gradient-to-b from-indigo-600 to-purple-700 border-cyan-300 scale-105 shadow-lg shadow-cyan-500/30'
                    : 'bg-gradient-to-b from-slate-800 to-slate-900 border-slate-700 hover:border-amber-400/80 hover:bg-slate-800/90'
                }`}
              >
                {/* Glow ring */}
                {isSelected && (
                  <div className="absolute -inset-1 bg-yellow-400 rounded-2xl blur-sm opacity-70 animate-pulse -z-10" />
                )}

                {/* Top Badge */}
                <div className="w-full flex justify-end">
                  {isSelected && (
                    <span className="bg-yellow-300 text-slate-950 font-black text-[10px] px-1.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-0.5">
                      <Sparkles className="w-3 h-3 fill-slate-950" /> PEGANG
                    </span>
                  )}
                </div>

                {/* Emoji Avatar */}
                <div className="text-4xl sm:text-5xl my-1 group-hover:scale-110 transition-transform duration-200 drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]">
                  {animal.emoji}
                </div>

                {/* Name Label */}
                <div className="w-full text-center mt-1">
                  <span className="font-extrabold text-xs sm:text-sm text-white tracking-wide block">
                    {animal.name}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
