import React from 'react';
import { Habitat, Animal } from '../types';
import { CheckCircle2, Sparkles } from 'lucide-react';

interface HabitatZoneProps {
  habitats: Habitat[];
  matchedAnimalsMap: Record<string, Animal[]>; // habitatId -> Array of Animals placed here
  hoveredHabitatId: string | null;
  onHabitatSelect?: (habitatId: string) => void;
}

export const HabitatZone: React.FC<HabitatZoneProps> = ({
  habitats,
  matchedAnimalsMap,
  hoveredHabitatId,
  onHabitatSelect
}) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 p-3 sm:p-4 w-full max-w-7xl mx-auto">
      {habitats.map((habitat) => {
        const isHovered = hoveredHabitatId === habitat.id;
        const placedAnimals = matchedAnimalsMap[habitat.id] || [];

        return (
          <div
            key={habitat.id}
            data-habitat-id={habitat.id}
            onClick={() => onHabitatSelect?.(habitat.id)}
            className={`relative group rounded-3xl p-3 sm:p-4 border-2 transition-all duration-300 shadow-xl overflow-hidden flex flex-col justify-between min-h-[130px] sm:min-h-[160px] bg-gradient-to-br ${
              habitat.bgGradient
            } ${
              isHovered
                ? `${habitat.borderColor} scale-105 ring-8 ring-emerald-400/50 shadow-[0_0_30px_rgba(52,211,153,0.6)] z-20`
                : 'border-white/20 hover:border-white/40 shadow-black/40'
            }`}
          >
            {/* Background shimmer effect */}
            <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform duration-500" />

            {/* Top Row: Habitat Name & Emoji */}
            <div className="flex items-center justify-between gap-1 z-10">
              <div className="flex items-center gap-2">
                <span className="text-2xl sm:text-3xl drop-shadow-[0_4px_8px_rgba(0,0,0,0.4)] animate-pulse">
                  {habitat.emoji}
                </span>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-white tracking-wide drop-shadow-md">
                    {habitat.name}
                  </h3>
                  <p className="text-[10px] sm:text-xs text-white/80 line-clamp-1 font-medium">
                    {habitat.description}
                  </p>
                </div>
              </div>

              {placedAnimals.length > 0 && (
                <div className="bg-emerald-500/90 text-white p-1 rounded-full shadow-md animate-bounce">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              )}
            </div>

            {/* Drop Zone Target Frame */}
            <div
              className={`mt-2 border-2 border-dashed rounded-2xl p-2 min-h-[55px] sm:min-h-[65px] flex items-center justify-center flex-wrap gap-2 transition-colors duration-200 ${
                isHovered
                  ? 'border-emerald-300 bg-emerald-500/30'
                  : 'border-white/30 bg-black/20'
              }`}
            >
              {placedAnimals.length === 0 ? (
                <div className="text-center py-1">
                  <span className={`text-[11px] sm:text-xs font-semibold ${isHovered ? 'text-emerald-200' : 'text-white/70'}`}>
                    {isHovered ? '✨ LEPASKAN DI SINI! ✨' : 'Seret Haiwan Ke Sini'}
                  </span>
                </div>
              ) : (
                placedAnimals.map((animal) => (
                  <div
                    key={animal.id}
                    className="bg-white/20 backdrop-blur-md border border-white/40 px-2.5 py-1 rounded-2xl flex items-center gap-1.5 shadow-lg animate-bounce"
                  >
                    <span className="text-xl sm:text-2xl drop-shadow">{animal.emoji}</span>
                    <span className="text-xs font-extrabold text-white">{animal.name}</span>
                    <Sparkles className="w-3 h-3 text-amber-300 fill-amber-300" />
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
