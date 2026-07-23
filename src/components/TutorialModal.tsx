import React from 'react';
import { Camera, Hand, CheckCircle2, Play } from 'lucide-react';

interface TutorialModalProps {
  onStart: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({ onStart }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border-2 border-cyan-400 p-6 sm:p-8 rounded-3xl max-w-lg w-full shadow-[0_0_60px_rgba(6,182,212,0.4)] text-slate-100 relative my-auto">
        {/* Title */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 bg-cyan-500/20 border border-cyan-400/40 rounded-2xl mb-2">
            <span className="text-4xl animate-bounce">🐾</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-300 bg-clip-text text-transparent">
            Panduan Bermain Habitat Haiwan AR
          </h2>
          <p className="text-xs sm:text-sm text-cyan-200 mt-1 font-medium">
            Kawal permainan menggunakan pergerakan tangan tanpa menyentuh skrin!
          </p>
        </div>

        {/* Steps */}
        <div className="space-y-3.5 mb-6">
          {/* Step 1 */}
          <div className="flex items-start gap-3 bg-slate-800/80 border border-slate-700 p-3.5 rounded-2xl">
            <div className="bg-cyan-500 text-slate-950 p-2 rounded-xl font-bold text-sm shrink-0">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-cyan-300">1. Hidupkan Kamera Selfie</h4>
              <p className="text-xs text-slate-300">
                Arahkan muka & tangan anda di hadapan kamera telefon atau komputer.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex items-start gap-3 bg-slate-800/80 border border-slate-700 p-3.5 rounded-2xl">
            <div className="bg-amber-500 text-slate-950 p-2 rounded-xl font-bold text-sm shrink-0">
              <Hand className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-amber-300">2. Hujung Jari Telunjuk (Cursor)</h4>
              <p className="text-xs text-slate-300">
                Gerakkan jari telunjuk anda untuk menggerakkan kursor bulat bercahaya di atas skrin.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex items-start gap-3 bg-slate-800/80 border border-slate-700 p-3.5 rounded-2xl">
            <div className="bg-emerald-500 text-slate-950 p-2 rounded-xl font-bold text-sm shrink-0 text-xl">
              🤌
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-emerald-300">3. Genggam / Pinch untuk Pegang Kad</h4>
              <p className="text-xs text-slate-300">
                Rapatkan hujung jari telunjuk dan ibu jari di atas kad haiwan untuk memegang & menyeret haiwan.
              </p>
            </div>
          </div>

          {/* Step 4 */}
          <div className="flex items-start gap-3 bg-slate-800/80 border border-slate-700 p-3.5 rounded-2xl">
            <div className="bg-purple-500 text-white p-2 rounded-xl font-bold text-sm shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-purple-300">4. Seret & Lepas Pada Habitat</h4>
              <p className="text-xs text-slate-300">
                Bawa haiwan ke habitat yang betul (Hutan, Laut, Gurun, Kutub dll) lalu lepaskan jari!
              </p>
            </div>
          </div>
        </div>

        {/* Start Button */}
        <button
          onClick={onStart}
          className="w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black text-lg py-4 px-6 rounded-2xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 tracking-wide"
        >
          <Play className="w-6 h-6 fill-slate-950" />
          <span>MULAKAN PERMAINAN AR</span>
        </button>
      </div>
    </div>
  );
};
