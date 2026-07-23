export interface Animal {
  id: string;
  name: string;
  emoji: string;
  habitatId: string;
  validHabitatIds: string[];
  fact: string;
  correctVoice: string;
  soundType: 'roar' | 'splash' | 'chirp' | 'honk' | 'ribbit' | 'trumpet' | 'squeak' | 'munch' | 'grunt';
  bgGradient: string;
  accentColor: string;
}

export interface Habitat {
  id: string;
  name: string;
  emoji: string;
  description: string;
  bgGradient: string;
  borderColor: string;
  textColor: string;
  iconBg: string;
}

export interface LevelConfig {
  level: number;
  title: string;
  habitatsCount: number;
  animalsCount: number;
  description: string;
}

export interface HandPosition {
  x: number; // 0..1 (screen relative)
  y: number; // 0..1 (screen relative)
  isPinching: boolean;
  pinchDistance: number;
  thumbTip: { x: number; y: number };
  indexTip: { x: number; y: number };
  rawLandmarks: Array<{ x: number; y: number; z: number }> | null;
  confidence: number;
}

export interface GameState {
  level: number;
  score: number;
  lives: number;
  combo: number;
  maxCombo: number;
  timeSeconds: number;
  matchedAnimals: string[]; // ids
  remainingAnimalIds: string[]; // ids for current level
  activeHabitatIds: string[]; // ids active for current level
  isGameActive: boolean;
  isPaused: boolean;
  isGameOver: boolean;
  isLevelComplete: boolean;
  selectedAnimalId: string | null;
  dragPos: { x: number; y: number } | null; // Screen % (0..100)
  soundEnabled: boolean;
  voiceEnabled: boolean;
  cameraActive: boolean;
  isCameraReady: boolean;
  cameraError: string | null;
  useMouseFallback: boolean;
  showTutorial: boolean;
  currentFactAnimal: Animal | null;
  mascotMessage: string;
  mascotMood: 'happy' | 'excited' | 'thinking' | 'celebrate';
}

export type MedalRank = 'emas' | 'perak' | 'gangsa';

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  createdTime?: string;
  size?: string;
  webViewLink?: string;
}

export interface DriveSavedProgress {
  appName: string;
  studentName: string;
  level: number;
  score: number;
  maxCombo: number;
  timeSeconds: number;
  dateSaved: string;
  matchedAnimalsCount: number;
  unlockedHabitatsCount: number;
}

