import React, { useEffect, useRef, useState } from 'react';
import { HandLandmarker } from '@mediapipe/tasks-vision';
import { HandPosition } from '../types';
import { initHandLandmarker, processVideoFrame, drawArOverlay } from '../utils/handTracker';
import { Camera, RefreshCw, AlertCircle, Sliders, CheckCircle2 } from 'lucide-react';

interface ArCameraViewProps {
  isActive: boolean;
  onHandPositionUpdate: (handPos: HandPosition | null) => void;
  onCameraStatusChange: (isReady: boolean, error: string | null) => void;
}

export const ArCameraView: React.FC<ArCameraViewProps> = ({
  isActive,
  onHandPositionUpdate,
  onCameraStatusChange
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pinchThreshold, setPinchThreshold] = useState<number>(0.08); // Default pinch sensitivity
  const [showSettings, setShowSettings] = useState(false);

  const landmarkerRef = useRef<HandLandmarker | null>(null);

  // Initialize MediaPipe & Camera Stream
  useEffect(() => {
    let stream: MediaStream | null = null;
    let isMounted = true;

    async function startCameraAndAI() {
      setIsLoading(true);
      setErrorMsg(null);

      // 1. Initialize HandLandmarker model
      const landmarker = await initHandLandmarker();
      if (!landmarker) {
        if (isMounted) {
          setErrorMsg('Gagal memuatkan model AI Hand Tracking. Sila gunakan Mod Tetikus.');
          setIsLoading(false);
          onCameraStatusChange(false, 'Gagal memuatkan model AI.');
        }
        return;
      }
      landmarkerRef.current = landmarker;

      // 2. Start Camera stream
      if (!isActive) {
        setIsLoading(false);
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 },
            frameRate: { ideal: 30 }
          },
          audio: false
        });

        if (videoRef.current && isMounted) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();

          setIsLoading(false);
          onCameraStatusChange(true, null);
        }
      } catch (err) {
        console.error('Camera access error:', err);
        if (isMounted) {
          const msg = 'Kebenaran kamera ditolak atau kamera tidak ditemui. Sila benarkan akses kamera.';
          setErrorMsg(msg);
          setIsLoading(false);
          onCameraStatusChange(false, msg);
        }
      }
    }

    if (isActive) {
      startCameraAndAI();
    } else {
      setIsLoading(false);
      onCameraStatusChange(false, null);
    }

    return () => {
      isMounted = false;
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isActive]);

  // Main Detection Loop
  useEffect(() => {
    if (!isActive) return;

    function renderLoop() {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const landmarker = landmarkerRef.current;

      if (video && canvas && landmarker && video.readyState >= 2) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Keep canvas dimensions synced with video
          if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
            canvas.width = video.videoWidth || 640;
            canvas.height = video.videoHeight || 480;
          }

          // Process Hand Detection
          const handPos = processVideoFrame(video, landmarker, pinchThreshold, 0.45);
          onHandPositionUpdate(handPos);

          // Render AR Skeleton & Cursor
          drawArOverlay(ctx, canvas.width, canvas.height, handPos, pinchThreshold);
        }
      }

      animFrameRef.current = requestAnimationFrame(renderLoop);
    }

    animFrameRef.current = requestAnimationFrame(renderLoop);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [isActive, pinchThreshold, onHandPositionUpdate]);

  if (!isActive) return null;

  return (
    <div className="relative w-full h-full min-h-[220px] sm:min-h-[300px] bg-black/80 rounded-3xl overflow-hidden border-2 border-cyan-500/50 shadow-2xl group">
      {/* Video Feed (Mirrored for Selfie View) */}
      <video
        ref={videoRef}
        playsInline
        muted
        className="w-full h-full object-cover -scale-x-100"
      />

      {/* AR Overlay Canvas (Also Mirrored in CSS or coordinates handled in script) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-30">
          <RefreshCw className="w-10 h-10 text-cyan-400 animate-spin mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">Menghidupkan Kamera & AI Vision...</h3>
          <p className="text-xs text-slate-400 max-w-md">
            Sila benarkan akses kamera untuk memulakan Hand Tracking real-time.
          </p>
        </div>
      )}

      {/* Error Overlay */}
      {errorMsg && !isLoading && (
        <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-30">
          <AlertCircle className="w-12 h-12 text-rose-500 mb-2 animate-bounce" />
          <h3 className="text-base font-bold text-rose-300 mb-1">Isu Kamera atau AI</h3>
          <p className="text-xs text-slate-300 mb-4 max-w-md">{errorMsg}</p>
        </div>
      )}

      {/* Top Controls Overlay */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-20 pointer-events-auto">
        <div className="bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-full border border-cyan-500/40 flex items-center gap-2 shadow-lg">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="text-[11px] font-semibold text-cyan-200">
            AR Hand Tracking (30+ FPS)
          </span>
        </div>

        {/* Sensitivity Calibration Settings Toggle */}
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="bg-slate-900/80 hover:bg-slate-800 text-slate-200 p-2 rounded-full border border-slate-700 shadow-lg text-xs flex items-center gap-1 transition-all"
          title="Tetapan Kepekaan Genggaman Jari (Pinch)"
        >
          <Sliders className="w-4 h-4 text-cyan-400" />
        </button>
      </div>

      {/* Pinch Sensitivity Slider Modal */}
      {showSettings && (
        <div className="absolute top-12 right-3 z-30 bg-slate-900/95 border border-cyan-500/50 p-4 rounded-2xl shadow-2xl w-64 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-bold text-cyan-300 flex items-center gap-1">
              <Sliders className="w-3.5 h-3.5" /> Kepekaan Pinch
            </h4>
            <button
              onClick={() => setShowSettings(false)}
              className="text-slate-400 hover:text-white text-xs"
            >
              ✕
            </button>
          </div>
          <p className="text-[11px] text-slate-300 mb-3">
            Penyelarasan jarak jari telunjuk & ibu jari untuk memegang kad haiwan:
          </p>

          <input
            type="range"
            min="0.04"
            max="0.15"
            step="0.01"
            value={pinchThreshold}
            onChange={(e) => setPinchThreshold(parseFloat(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer mb-1"
          />

          <div className="flex justify-between text-[10px] text-slate-400">
            <span>Ketat (Rapat)</span>
            <span className="text-cyan-300 font-bold">{Math.round(pinchThreshold * 100)}%</span>
            <span>Longgar (Jauh)</span>
          </div>
        </div>
      )}
    </div>
  );
};
