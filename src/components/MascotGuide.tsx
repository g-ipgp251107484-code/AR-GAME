import React from 'react';
import { Volume2 } from 'lucide-react';

interface MascotGuideProps {
  message: string;
  mood: 'happy' | 'excited' | 'thinking' | 'celebrate';
  onReplayVoice?: () => void;
}

export const MascotGuide: React.FC<MascotGuideProps> = ({
  message,
  mood,
  onReplayVoice
}) => {
  const moodEmoji = {
    happy: '🦌',
    excited: '🎉',
    thinking: '🤔',
    celebrate: '🌟'
  }[mood];

  return (
    <div className="fixed bottom-4 left-4 z-30 flex items-end gap-3 pointer-events-auto max-w-sm sm:max-w-md animate-bounceIn">
      {/* Mascot Avatar */}
      <div className="relative group cursor-pointer" onClick={onReplayVoice}>
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 border-2 border-white shadow-xl flex items-center justify-center text-3xl sm:text-4xl shadow-amber-500/30 group-hover:scale-110 transition-transform">
          {moodEmoji}
        </div>
        <button
          onClick={onReplayVoice}
          className="absolute -top-1 -right-1 bg-indigo-600 hover:bg-indigo-500 text-white p-1 rounded-full border border-white shadow text-xs"
          title="Ulang Suara Panduan"
        >
          <Volume2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Speech Bubble */}
      <div className="bg-slate-900/95 border-2 border-amber-400/80 p-3 sm:p-3.5 rounded-2xl rounded-bl-none shadow-2xl backdrop-blur-md relative">
        <div className="flex items-center gap-1 mb-0.5">
          <span className="text-[10px] font-extrabold text-amber-300 uppercase tracking-wider">
            Kiki Si Kancil (Panduan AR)
          </span>
        </div>
        <p className="text-xs sm:text-sm font-semibold text-white leading-snug">
          {message}
        </p>
      </div>
    </div>
  );
};
