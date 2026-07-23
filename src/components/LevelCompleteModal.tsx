import React, { useEffect } from 'react';
import { MedalRank } from '../types';
import { triggerLevelCompleteConfetti } from '../utils/sound';
import { Star, Trophy, ArrowRight, RotateCcw, Cloud } from 'lucide-react';

interface LevelCompleteModalProps {
  level: number;
  score: number;
  timeSeconds: number;
  maxCombo: number;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onRestartGame: () => void;
  onOpenDrive?: () => void;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({
  level,
  score,
  timeSeconds,
  maxCombo,
  hasNextLevel,
  onNextLevel,
  onRestartGame,
  onOpenDrive
}) => {
  useEffect(() => {
    triggerLevelCompleteConfetti();
  }, []);

  // Determine Stars and Medal
  const stars = score >= 80 ? 3 : score >= 40 ? 2 : 1;
  const medal: MedalRank = stars === 3 ? 'emas' : stars === 2 ? 'perak' : 'gangsa';

  const medalData = {
    emas: { title: 'Pingat Emas', emoji: '🥇', bg: 'from-amber-500 to-yellow-600', text: 'text-amber-300' },
    perak: { title: 'Pingat Perak', emoji: '🥈', bg: 'from-slate-400 to-slate-600', text: 'text-slate-200' },
    gangsa: { title: 'Pingat Gangsa', emoji: '🥉', bg: 'from-orange-600 to-amber-800', text: 'text-orange-300' }
  }[medal];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 border-2 border-indigo-400 p-6 sm:p-8 rounded-3xl max-w-lg w-full shadow-[0_0_60px_rgba(99,102,241,0.5)] text-center relative overflow-hidden transform animate-scaleUp">
        {/* Header Ribbon */}
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2 rounded-full shadow-lg mb-4">
          <Trophy className="w-5 h-5 text-slate-950 fill-slate-950" />
          <span className="text-base font-extrabold text-slate-950 uppercase tracking-wide">
            TAHAP {level} SELESAI!
          </span>
        </div>

        {/* Medal Badge */}
        <div className="my-4">
          <div className="text-7xl sm:text-8xl animate-bounce drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]">
            {medalData.emoji}
          </div>
          <h2 className={`text-2xl font-black ${medalData.text} mt-2`}>
            {medalData.title}
          </h2>
        </div>

        {/* Star Rating Display */}
        <div className="flex justify-center gap-2 my-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Star
              key={i}
              className={`w-10 h-10 transition-transform duration-500 ${
                i < stars
                  ? 'text-yellow-400 fill-yellow-400 scale-110 drop-shadow-[0_0_12px_rgba(250,204,21,0.8)]'
                  : 'text-slate-700 fill-slate-800 scale-90'
              }`}
            />
          ))}
        </div>

        {/* Score & Game Summary */}
        <div className="grid grid-cols-3 gap-3 bg-slate-800/80 border border-slate-700 p-3.5 rounded-2xl mb-6">
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Jumlah Markah</span>
            <span className="text-xl font-extrabold text-amber-300">{score}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Masa</span>
            <span className="text-xl font-extrabold text-cyan-300">{timeSeconds}s</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Combo Maks</span>
            <span className="text-xl font-extrabold text-orange-400">x{maxCombo}</span>
          </div>
        </div>

        {/* Save Certificate to Google Drive Button */}
        {onOpenDrive && (
          <button
            onClick={onOpenDrive}
            className="w-full mb-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-3 px-4 rounded-2xl shadow-lg border border-emerald-400 flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <Cloud className="w-5 h-5 text-emerald-200 animate-pulse" />
            <span>Simpan Sijil & Kemajuan ke Google Drive ☁️</span>
          </button>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={onRestartGame}
            className="w-full sm:w-1/2 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold py-3.5 px-4 rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5 text-slate-400" />
            <span>Main Semula</span>
          </button>

          {hasNextLevel ? (
            <button
              onClick={onNextLevel}
              className="w-full sm:w-1/2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-extrabold py-3.5 px-4 rounded-2xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <span>Tahap Seterusnya</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={onRestartGame}
              className="w-full sm:w-1/2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black py-3.5 px-4 rounded-2xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <span>TAMAT! MAIN LAGI</span>
              <Trophy className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
