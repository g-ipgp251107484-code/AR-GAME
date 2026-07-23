import React, { useEffect, useState } from 'react';
import { Animal, Habitat } from '../types';
import { Sparkles, CheckCircle, ArrowRight } from 'lucide-react';

interface FactModalProps {
  animal: Animal;
  habitat: Habitat;
  onClose: () => void;
}

export const FactModal: React.FC<FactModalProps> = ({ animal, habitat, onClose }) => {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const duration = 3000; // 3 seconds educational modal
    const intervalTime = 50;
    const step = (100 / (duration / intervalTime));

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev <= 0) {
          clearInterval(timer);
          onClose();
          return 0;
        }
        return prev - step;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 border-2 border-emerald-400 p-6 sm:p-8 rounded-3xl max-w-md w-full shadow-[0_0_50px_rgba(16,185,129,0.5)] text-center relative overflow-hidden transform animate-scaleUp">
        {/* Confetti / Stars particles decorative background */}
        <div className="absolute top-2 left-2 text-3xl animate-bounce">✨</div>
        <div className="absolute top-2 right-2 text-3xl animate-bounce delay-100">⭐</div>

        {/* Top Header */}
        <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-400/50 px-4 py-1.5 rounded-full mb-4">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-extrabold text-emerald-300 uppercase tracking-wider">
            JAWAPAN BETUL! +10 MARKAH
          </span>
        </div>

        {/* Animal & Habitat Animation Pair */}
        <div className="flex items-center justify-center gap-4 my-4">
          <div className="bg-white/10 p-4 rounded-3xl border border-white/20 text-6xl sm:text-7xl shadow-xl animate-bounce">
            {animal.emoji}
          </div>
          <ArrowRight className="w-8 h-8 text-emerald-400 animate-pulse" />
          <div className="bg-white/10 p-4 rounded-3xl border border-white/20 text-6xl sm:text-7xl shadow-xl">
            {habitat.emoji}
          </div>
        </div>

        {/* Animal Name & Habitat Name */}
        <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-2 tracking-wide">
          {animal.name} &rarr; {habitat.name}
        </h3>

        {/* Educational Fact Box */}
        <div className="bg-emerald-900/50 border border-emerald-500/40 p-4 rounded-2xl mb-6 shadow-inner text-left">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span className="text-xs font-bold text-emerald-300 uppercase">
              Fakta Menarik
            </span>
          </div>
          <p className="text-sm sm:text-base font-medium text-emerald-100 leading-relaxed">
            {animal.fact}
          </p>
        </div>

        {/* Next / Close button & Progress timer bar */}
        <button
          onClick={onClose}
          className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-extrabold text-base py-3.5 px-6 rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 mb-3"
        >
          <span>Teruskan Bermain</span>
          <ArrowRight className="w-5 h-5" />
        </button>

        {/* 3s Auto Close Progress Bar */}
        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
          <div
            className="bg-emerald-400 h-full transition-all duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};
