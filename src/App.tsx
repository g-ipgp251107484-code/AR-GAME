import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ALL_ANIMALS, ALL_HABITATS, LEVEL_CONFIGS } from './data/gameData';
import { Animal, Habitat, HandPosition, GameState } from './types';
import { soundFx, speakMalay } from './utils/sound';
import { HeaderBar } from './components/HeaderBar';
import { HabitatZone } from './components/HabitatZone';
import { AnimalCardTray } from './components/AnimalCardTray';
import { ArCameraView } from './components/ArCameraView';
import { FactModal } from './components/FactModal';
import { LevelCompleteModal } from './components/LevelCompleteModal';
import { TutorialModal } from './components/TutorialModal';
import { MascotGuide } from './components/MascotGuide';
import { GoogleDriveModal } from './components/GoogleDriveModal';
import { Sparkles, RefreshCw, Hand, Volume2 } from 'lucide-react';

export default function App() {
  // Game Setup State
  const [level, setLevel] = useState<number>(1);
  const [score, setScore] = useState<number>(0);
  const [lives, setLives] = useState<number>(3);
  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [timeSeconds, setTimeSeconds] = useState<number>(0);

  const [activeHabitats, setActiveHabitats] = useState<Habitat[]>([]);
  const [remainingAnimals, setRemainingAnimals] = useState<Animal[]>([]);
  const [matchedAnimalsMap, setMatchedAnimalsMap] = useState<Record<string, Animal[]>>({});

  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);
  const [hoveredHabitatId, setHoveredHabitatId] = useState<string | null>(null);
  const [hoveredAnimalId, setHoveredAnimalId] = useState<string | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);

  const [currentFact, setCurrentFact] = useState<{ animal: Animal; habitat: Habitat } | null>(null);
  const [isLevelComplete, setIsLevelComplete] = useState<boolean>(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(true);
  const [showDriveModal, setShowDriveModal] = useState<boolean>(false);

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [cameraActive, setCameraActive] = useState<boolean>(true);
  const [useMouseFallback, setUseMouseFallback] = useState<boolean>(false);

  const [mascotMessage, setMascotMessage] = useState<string>('Selamat datang! Tunjukkan tangan anda di hadapan kamera untuk bermain AR.');
  const [mascotMood, setMascotMood] = useState<'happy' | 'excited' | 'thinking' | 'celebrate'>('happy');

  // Track previous pinch state for gesture change detection
  const wasPinchingRef = useRef<boolean>(false);
  const selectedAnimalRef = useRef<Animal | null>(null);
  selectedAnimalRef.current = selectedAnimal;

  // Setup Level Function
  const startLevel = useCallback((lvlNum: number) => {
    const config = LEVEL_CONFIGS.find((c) => c.level === lvlNum) || LEVEL_CONFIGS[0];

    let selectedHabitats: Habitat[] = [];
    let selectedAnimals: Animal[] = [];

    if (lvlNum === 1) {
      // Level 1: Hutan & Laut + 3 Animals (Singa, Harimau, Ikan)
      selectedHabitats = ALL_HABITATS.filter((h) => h.id === 'hutan' || h.id === 'laut');
      selectedAnimals = ALL_ANIMALS.filter((a) => a.id === 'singa' || a.id === 'harimau' || a.id === 'ikan');
    } else if (lvlNum === 2) {
      // Level 2: 4 Habitats (Hutan, Laut, Gurun, Kutub) + 6 Animals
      selectedHabitats = ALL_HABITATS.filter((h) => ['hutan', 'laut', 'gurun', 'kutub'].includes(h.id));
      selectedAnimals = ALL_ANIMALS.filter((a) =>
        ['singa', 'ikan', 'harimau', 'unta', 'penguin', 'panda'].includes(a.id)
      );
    } else if (lvlNum === 3) {
      // Level 3: 6 Habitats + 10 Animals
      selectedHabitats = ALL_HABITATS.filter((h) => ['hutan', 'laut', 'gurun', 'kutub', 'padang_rumput', 'pokok'].includes(h.id));
      selectedAnimals = [...ALL_ANIMALS];
    } else {
      // Level 4: 8 Random Habitats + 10 Animals
      const shuffledHabitats = [...ALL_HABITATS].sort(() => 0.5 - Math.random());
      selectedHabitats = shuffledHabitats.slice(0, config.habitatsCount);
      selectedAnimals = [...ALL_ANIMALS].sort(() => 0.5 - Math.random());
    }

    setLevel(lvlNum);
    setActiveHabitats(selectedHabitats);
    setRemainingAnimals(selectedAnimals);
    setMatchedAnimalsMap({});
    setSelectedAnimal(null);
    setDragPos(null);
    setHoveredHabitatId(null);
    setHoveredAnimalId(null);
    setIsLevelComplete(false);
    setCombo(0);

    const levelMsg = `Tahap ${lvlNum}: ${config.description}`;
    setMascotMessage(levelMsg);
    setMascotMood('excited');
    if (voiceEnabled) speakMalay(levelMsg);
  }, [voiceEnabled]);

  // Initial Game Load
  useEffect(() => {
    startLevel(1);
  }, [startLevel]);

  // Timer Effect
  useEffect(() => {
    if (showTutorial || isLevelComplete || currentFact) return;

    const timer = setInterval(() => {
      setTimeSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [showTutorial, isLevelComplete, currentFact]);

  // Execute Animal Habitat Match Evaluation
  const handleAnimalDropOnHabitat = useCallback((animal: Animal, targetHabitatId: string) => {
    const isCorrect = animal.validHabitatIds.includes(targetHabitatId) || animal.habitatId === targetHabitatId;
    const targetHabitat = ALL_HABITATS.find((h) => h.id === targetHabitatId);

    if (isCorrect && targetHabitat) {
      // CORRECT MATCH!
      if (soundEnabled) {
        soundFx.playCorrectSound();
        soundFx.playAnimalTypeSound(animal.soundType);
      }

      const pointsEarned = 10 + combo * 5;
      const newScore = score + pointsEarned;
      const newCombo = combo + 1;

      setScore(newScore);
      setCombo(newCombo);
      setMaxCombo((prev) => Math.max(prev, newCombo));

      // Add to matched map
      setMatchedAnimalsMap((prev) => ({
        ...prev,
        [targetHabitatId]: [...(prev[targetHabitatId] || []), animal]
      }));

      // Remove from remaining
      setRemainingAnimals((prev) => {
        const next = prev.filter((a) => a.id !== animal.id);
        if (next.length === 0) {
          // Level Complete!
          setTimeout(() => {
            if (soundEnabled) soundFx.playLevelCompleteSound();
            setIsLevelComplete(true);
            const msg = `Tahniah! Anda telah melengkapkan Tahap ${level}!`;
            setMascotMessage(msg);
            setMascotMood('celebrate');
            if (voiceEnabled) speakMalay(msg);
          }, 1200);
        }
        return next;
      });

      // Voice Feedback
      setMascotMessage(animal.correctVoice);
      setMascotMood('celebrate');
      if (voiceEnabled) speakMalay(animal.correctVoice);

      // Open Educational Fact Modal
      setCurrentFact({ animal, habitat: targetHabitat });
    } else {
      // INCORRECT MATCH
      if (soundEnabled) soundFx.playWrongSound();

      setCombo(0);
      const wrongMsg = `Cuba lagi! ${animal.name} tidak tinggal di habitat ini.`;
      setMascotMessage(wrongMsg);
      setMascotMood('thinking');
      if (voiceEnabled) speakMalay('Cuba lagi. Fikirkan habitat yang sesuai.');
    }

    // Reset Drag State
    setSelectedAnimal(null);
    setDragPos(null);
    setHoveredHabitatId(null);
  }, [combo, score, level, soundEnabled, voiceEnabled]);

  // Hand Position Update Listener from AR Camera View
  const handleHandPositionUpdate = useCallback((handPos: HandPosition | null) => {
    if (!handPos || useMouseFallback) {
      wasPinchingRef.current = false;
      return;
    }

    // Hand coordinates in screen % (0..100)
    const screenX = handPos.x * window.innerWidth;
    const screenY = handPos.y * window.innerHeight;

    setDragPos({ x: (handPos.x * 100), y: (handPos.y * 100) });

    // Collision Detection: Find element under index finger tip
    const elemUnderCursor = document.elementFromPoint(screenX, screenY);

    if (elemUnderCursor) {
      // 1. Check if hovering/grabbing an animal card
      const animalElem = elemUnderCursor.closest('[data-animal-id]');
      const animalId = animalElem?.getAttribute('data-animal-id');
      setHoveredAnimalId(animalId || null);

      // 2. Check if hovering over a habitat zone
      const habitatElem = elemUnderCursor.closest('[data-habitat-id]');
      const habitatId = habitatElem?.getAttribute('data-habitat-id');
      setHoveredHabitatId(habitatId || null);

      // GESTURE PINCH ACTION (Pinch started)
      if (handPos.isPinching && !wasPinchingRef.current) {
        // Pinch started just now!
        if (animalId && !selectedAnimalRef.current) {
          const pickedAnimal = ALL_ANIMALS.find((a) => a.id === animalId);
          if (pickedAnimal) {
            setSelectedAnimal(pickedAnimal);
            if (soundEnabled) soundFx.playDragSound();
            const pickMsg = `Memegang ${pickedAnimal.name}! Seret ke habitat...`;
            setMascotMessage(pickMsg);
            setMascotMood('excited');
          }
        }
      }

      // GESTURE PINCH RELEASED (Unpinch / Drop)
      if (!handPos.isPinching && wasPinchingRef.current) {
        if (selectedAnimalRef.current) {
          if (habitatId) {
            handleAnimalDropOnHabitat(selectedAnimalRef.current, habitatId);
          } else {
            // Dropped in blank area
            if (soundEnabled) soundFx.playDropSound();
            setSelectedAnimal(null);
            setDragPos(null);
            setHoveredHabitatId(null);
          }
        }
      }
    }

    wasPinchingRef.current = handPos.isPinching;
  }, [useMouseFallback, soundEnabled, handleAnimalDropOnHabitat]);

  // Mouse / Touch Selection Fallback Handler
  const handleSelectAnimalMouse = (animal: Animal) => {
    if (selectedAnimal?.id === animal.id) {
      setSelectedAnimal(null);
      setHoveredHabitatId(null);
      return;
    }

    setSelectedAnimal(animal);
    if (soundEnabled) soundFx.playDragSound();
    const pickMsg = `Memegang ${animal.name}! Ketik habitat untuk meletakkan.`;
    setMascotMessage(pickMsg);
    setMascotMood('excited');
  };

  const handleSelectHabitatMouse = (habitatId: string) => {
    if (selectedAnimal) {
      handleAnimalDropOnHabitat(selectedAnimal, habitatId);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between select-none overflow-x-hidden relative font-['Fredoka',sans-serif]">
      {/* Top Header Bar */}
      <HeaderBar
        gameState={{
          level,
          score,
          lives,
          combo,
          maxCombo,
          timeSeconds,
          matchedAnimals: (Object.values(matchedAnimalsMap) as Animal[][]).flat().map((a) => a.id),
          remainingAnimalIds: remainingAnimals.map((a) => a.id),
          activeHabitatIds: activeHabitats.map((h) => h.id),
          isGameActive: !isLevelComplete && !showTutorial,
          isPaused: false,
          isGameOver: false,
          isLevelComplete,
          selectedAnimalId: selectedAnimal?.id || null,
          dragPos,
          soundEnabled,
          voiceEnabled,
          cameraActive,
          isCameraReady: true,
          cameraError: null,
          useMouseFallback,
          showTutorial,
          currentFactAnimal: currentFact?.animal || null,
          mascotMessage,
          mascotMood
        }}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
        onToggleVoice={() => setVoiceEnabled(!voiceEnabled)}
        onToggleCamera={() => setCameraActive(!cameraActive)}
        onToggleMouseFallback={() => setUseMouseFallback(!useMouseFallback)}
        onShowTutorial={() => setShowTutorial(true)}
        onOpenDrive={() => setShowDriveModal(true)}
      />

      {/* Main Playing Field */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-2 sm:p-4 flex flex-col justify-between gap-4 relative z-10">
        {/* Top Habitats Drop Area */}
        <HabitatZone
          habitats={activeHabitats}
          matchedAnimalsMap={matchedAnimalsMap}
          hoveredHabitatId={hoveredHabitatId}
          onHabitatSelect={handleSelectHabitatMouse}
        />

        {/* Center Grid: Camera Feed / Hand Tracker Feed */}
        <div className="w-full max-w-4xl mx-auto px-2 relative my-auto">
          {cameraActive && !useMouseFallback ? (
            <div className="h-[240px] sm:h-[340px] md:h-[380px] w-full">
              <ArCameraView
                isActive={cameraActive}
                onHandPositionUpdate={handleHandPositionUpdate}
                onCameraStatusChange={(ready, err) => {
                  if (err) setUseMouseFallback(true);
                }}
              />
            </div>
          ) : (
            <div className="bg-slate-900/90 border-2 border-slate-800 rounded-3xl p-6 text-center max-w-xl mx-auto shadow-2xl">
              <Hand className="w-12 h-12 text-amber-400 mx-auto mb-3 animate-pulse" />
              <h3 className="text-lg font-bold text-white mb-1">Mod Kawalan Tetikus / Sentuhan Skrin</h3>
              <p className="text-xs text-slate-300 mb-4">
                Ketik mana-mana kad haiwan di bawah, kemudian ketik habitat di atas untuk memadankan!
              </p>
              <button
                onClick={() => {
                  setCameraActive(true);
                  setUseMouseFallback(false);
                }}
                className="bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white font-bold text-xs py-2.5 px-5 rounded-full shadow-lg transition-all"
              >
                Tukar Ke Mod Hand Tracking Kamera AR 🎥
              </button>
            </div>
          )}
        </div>

        {/* Floating Selected Dragging Preview Card (follows finger cursor) */}
        {selectedAnimal && dragPos && !useMouseFallback && (
          <div
            className="fixed z-50 pointer-events-none transform -translate-x-1/2 -translate-y-1/2 bg-amber-500 border-4 border-yellow-200 px-4 py-3 rounded-3xl shadow-[0_0_40px_rgba(245,158,11,0.9)] flex items-center gap-3 animate-pulse"
            style={{ left: `${dragPos.x}%`, top: `${dragPos.y}%` }}
          >
            <span className="text-4xl drop-shadow">{selectedAnimal.emoji}</span>
            <span className="text-base font-black text-slate-950 uppercase tracking-wide">
              {selectedAnimal.name}
            </span>
          </div>
        )}

        {/* Bottom Animal Cards Tray */}
        <AnimalCardTray
          animals={remainingAnimals}
          selectedAnimalId={selectedAnimal?.id || null}
          hoveredAnimalId={hoveredAnimalId}
          onSelectAnimal={handleSelectAnimalMouse}
          useMouseFallback={useMouseFallback}
        />
      </main>

      {/* Mascot Assistant Guide */}
      <MascotGuide
        message={mascotMessage}
        mood={mascotMood}
        onReplayVoice={() => {
          if (voiceEnabled) speakMalay(mascotMessage);
        }}
      />

      {/* Educational 3-Second Fact Modal */}
      {currentFact && (
        <FactModal
          animal={currentFact.animal}
          habitat={currentFact.habitat}
          onClose={() => setCurrentFact(null)}
        />
      )}

      {/* Level Completion Celebration Modal */}
      {isLevelComplete && (
        <LevelCompleteModal
          level={level}
          score={score}
          timeSeconds={timeSeconds}
          maxCombo={maxCombo}
          hasNextLevel={level < LEVEL_CONFIGS.length}
          onNextLevel={() => startLevel(level + 1)}
          onRestartGame={() => startLevel(1)}
          onOpenDrive={() => setShowDriveModal(true)}
        />
      )}

      {/* Interactive Gameplay Tutorial Modal */}
      {showTutorial && (
        <TutorialModal onStart={() => setShowTutorial(false)} />
      )}

      {/* Google Drive Integration Modal */}
      <GoogleDriveModal
        isOpen={showDriveModal}
        onClose={() => setShowDriveModal(false)}
        gameState={{
          level,
          score,
          maxCombo,
          timeSeconds,
        }}
        onLoadProgress={(loadedLevel, loadedScore) => {
          setLevel(loadedLevel);
          setScore(loadedScore);
          startLevel(loadedLevel);
          setShowDriveModal(false);
        }}
      />
    </div>
  );
}
