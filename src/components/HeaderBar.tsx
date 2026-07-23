import React from 'react';
import { GameState } from '../types';
import { Heart, Volume2, VolumeX, Camera, CameraOff, HelpCircle, Flame, Clock, Trophy, Sparkles, MousePointer, Cloud } from 'lucide-react';

interface HeaderBarProps {
  gameState: GameState;
  onToggleSound: () => void;
  onToggleVoice: () => void;
  onToggleCamera: () => void;
  onToggleMouseFallback: () => void;
  onShowTutorial: () => void;
  onOpenDrive: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  gameState,
  onToggleSound,
  onToggleVoice,
  onToggleCamera,
  onToggleMouseFallback,
  onShowTutorial,
  onOpenDrive,
}) => {

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-700/80 px-3 sm:px-6 py-2.5 shadow-2xl z-40 relative">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* Title Badge & Level */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2 bg-gradient-to-r from-amber-500 via-orange-500 to-emerald-500 p-0.5 rounded-2xl shadow-lg">
            <div className="bg-slate-900 px-3 py-1 rounded-[14px] flex items-center gap-2">
              <span className="text-xl sm:text-2xl animate-bounce">🐾</span>
              <h1 className="text-base sm:text-xl font-bold bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-300 bg-clip-text text-transparent tracking-wide">
                Habitat Haiwan AR
              </h1>
            </div>
          </div>

          <div className="bg-indigo-600/80 border border-indigo-400/50 px-2.5 sm:px-3 py-1 rounded-full flex items-center gap-1.5 shadow-md">
            <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-yellow-300" />
            <span className="text-xs sm:text-sm font-semibold text-indigo-100">
              Tahap {gameState.level}
            </span>
          </div>
        </div>

        {/* Stats Section: Score, Hearts, Timer, Combo */}
        <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
          {/* Score */}
          <div className="bg-amber-950/60 border border-amber-500/40 px-3 py-1 rounded-2xl flex items-center gap-1.5 shadow-inner">
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="text-xs text-amber-200 font-medium">Markah:</span>
            <span className="text-base sm:text-lg font-bold text-amber-300 min-w-[2.5rem] text-right">
              {gameState.score}
            </span>
          </div>

          {/* Combo Meter */}
          {gameState.combo > 1 && (
            <div className="bg-gradient-to-r from-orange-600 to-red-600 border border-orange-400 px-2.5 py-1 rounded-full flex items-center gap-1 animate-bounce shadow-lg">
              <Flame className="w-4 h-4 text-yellow-200 fill-yellow-300" />
              <span className="text-xs sm:text-sm font-extrabold text-white">
                Combo x{gameState.combo}!
              </span>
            </div>
          )}

          {/* Lives (Hearts) */}
          <div className="flex items-center gap-1 bg-slate-800/80 px-2.5 py-1 rounded-full border border-slate-700">
            {Array.from({ length: 3 }).map((_, i) => (
              <Heart
                key={i}
                className={`w-4 h-4 transition-all duration-300 ${
                  i < gameState.lives
                    ? 'text-rose-500 fill-rose-500 scale-100 drop-shadow-[0_0_6px_rgba(244,63,94,0.6)]'
                    : 'text-slate-600 fill-slate-700 scale-90 opacity-40'
                }`}
              />
            ))}
          </div>

          {/* Timer */}
          <div className="bg-slate-800/80 border border-slate-700 px-2.5 py-1 rounded-full flex items-center gap-1.5 text-slate-300">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-xs sm:text-sm font-mono font-semibold">
              {formatTime(gameState.timeSeconds)}
            </span>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Camera / Mouse Toggle */}
          <button
            onClick={onToggleCamera}
            title={gameState.cameraActive ? 'Kamera AR Aktif' : 'Guna Kamera AR'}
            className={`p-2 rounded-xl border font-medium text-xs flex items-center gap-1 transition-all shadow-md active:scale-95 ${
              gameState.cameraActive
                ? 'bg-emerald-600/90 hover:bg-emerald-500 border-emerald-400 text-white'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-300'
            }`}
          >
            {gameState.cameraActive ? (
              <Camera className="w-4 h-4 text-emerald-200" />
            ) : (
              <CameraOff className="w-4 h-4 text-slate-400" />
            )}
            <span className="hidden md:inline">
              {gameState.cameraActive ? 'AR Kamera' : 'Kamera Mati'}
            </span>
          </button>

          {/* Mouse Touch Fallback toggle */}
          <button
            onClick={onToggleMouseFallback}
            title="Tukar antara Kawalan Tetikus/Sentuhan atau Hand Tracking AR"
            className={`p-2 rounded-xl border text-xs flex items-center gap-1 transition-all ${
              gameState.useMouseFallback
                ? 'bg-amber-600/90 hover:bg-amber-500 border-amber-400 text-white'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-300'
            }`}
          >
            <MousePointer className="w-4 h-4" />
            <span className="hidden md:inline">
              {gameState.useMouseFallback ? 'Mod Tetikus' : 'Mod AR Tangan'}
            </span>
          </button>

          {/* Sound Mute/Unmute */}
          <button
            onClick={onToggleSound}
            title={gameState.soundEnabled ? 'Matikan Bunyi' : 'Hidupkan Bunyi'}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-all active:scale-95"
          >
            {gameState.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-cyan-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500" />
            )}
          </button>

          {/* Google Drive Button */}
          <button
            onClick={onOpenDrive}
            title="Google Drive (Simpan & Muat Sijil)"
            className="p-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 border border-emerald-400 text-white font-bold text-xs flex items-center gap-1.5 shadow-md active:scale-95"
          >
            <Cloud className="w-4 h-4 text-emerald-200 animate-pulse" />
            <span className="hidden sm:inline">Google Drive</span>
          </button>

          {/* Help / Tutorial */}
          <button
            onClick={onShowTutorial}
            title="Cara Bermain"
            className="p-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 border border-cyan-400 text-white font-bold text-xs flex items-center gap-1 shadow-md active:scale-95"
          >
            <HelpCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Panduan</span>
          </button>
        </div>
      </div>
    </header>
  );
};
