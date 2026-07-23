import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { HandPosition } from '../types';

let handLandmarkerInstance: HandLandmarker | null = null;
let isLoadingLandmarker = false;

// Smoothed coordinates for exponential filter
let smoothedX = 0.5;
let smoothedY = 0.5;
let smoothedPinchDist = 0.2;

export async function initHandLandmarker(): Promise<HandLandmarker | null> {
  if (handLandmarkerInstance) return handLandmarkerInstance;
  if (isLoadingLandmarker) {
    while (isLoadingLandmarker) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return handLandmarkerInstance;
  }

  try {
    isLoadingLandmarker = true;
    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
    );

    handLandmarkerInstance = await HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
        delegate: 'GPU'
      },
      runningMode: 'VIDEO',
      numHands: 1
    });

    isLoadingLandmarker = false;
    return handLandmarkerInstance;
  } catch (err) {
    console.error('Failed to load MediaPipe HandLandmarker:', err);
    isLoadingLandmarker = false;
    return null;
  }
}

export function processVideoFrame(
  video: HTMLVideoElement,
  landmarker: HandLandmarker,
  pinchThreshold: number = 0.08,
  smoothingAlpha: number = 0.4
): HandPosition | null {
  if (!video || video.readyState < 2) return null;

  try {
    const timestamp = performance.now();
    const results = landmarker.detectForVideo(video, timestamp);

    if (!results || !results.landmarks || results.landmarks.length === 0) {
      return null;
    }

    const landmarks = results.landmarks[0]; // First detected hand

    // Landmark 4: Thumb Tip, Landmark 8: Index Finger Tip
    const thumb = landmarks[4];
    const index = landmarks[8];

    if (!thumb || !index) return null;

    // Because webcam is horizontally mirrored for selfie view:
    // Mirroring X coordinate: (1 - x)
    const rawIndexX = 1 - index.x;
    const rawIndexY = index.y;

    const rawThumbX = 1 - thumb.x;
    const rawThumbY = thumb.y;

    // Calculate pinch distance between index tip and thumb tip
    const currentPinchDist = Math.hypot(rawIndexX - rawThumbX, rawIndexY - rawThumbY);

    // Exponential smoothing
    smoothedX = smoothedX * (1 - smoothingAlpha) + rawIndexX * smoothingAlpha;
    smoothedY = smoothedY * (1 - smoothingAlpha) + rawIndexY * smoothingAlpha;
    smoothedPinchDist = smoothedPinchDist * (1 - smoothingAlpha) + currentPinchDist * smoothingAlpha;

    const isPinching = smoothedPinchDist < pinchThreshold;

    return {
      x: Math.max(0, Math.min(1, smoothedX)),
      y: Math.max(0, Math.min(1, smoothedY)),
      isPinching,
      pinchDistance: smoothedPinchDist,
      thumbTip: { x: rawThumbX, y: rawThumbY },
      indexTip: { x: rawIndexX, y: rawIndexY },
      rawLandmarks: landmarks.map((lm) => ({
        x: 1 - lm.x, // Mirrored X
        y: lm.y,
        z: lm.z
      })),
      confidence: results.handedness?.[0]?.[0]?.score || 0.9
    };
  } catch (e) {
    console.warn('Error detecting hand in video frame:', e);
    return null;
  }
}

// Hand bone connections for drawing AR skeleton
export const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [5, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [9, 13], [13, 14], [14, 15], [15, 16], // Ring
  [13, 17], [17, 18], [18, 19], [19, 20], // Pinky
  [0, 17]                               // Palm base
];

export function drawArOverlay(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  handPos: HandPosition | null,
  pinchThreshold: number = 0.08
) {
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  if (!handPos || !handPos.rawLandmarks) return;

  const lms = handPos.rawLandmarks;

  // 1. Draw Skeleton Lines
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';

  HAND_CONNECTIONS.forEach(([i, j]) => {
    const pt1 = lms[i];
    const pt2 = lms[j];
    if (!pt1 || !pt2) return;

    const x1 = pt1.x * canvasWidth;
    const y1 = pt1.y * canvasHeight;
    const x2 = pt2.x * canvasWidth;
    const y2 = pt2.y * canvasHeight;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = handPos.isPinching ? 'rgba(34, 197, 94, 0.8)' : 'rgba(56, 189, 248, 0.6)';
    ctx.stroke();
  });

  // 2. Draw Landmark Dots
  lms.forEach((lm, idx) => {
    const x = lm.x * canvasWidth;
    const y = lm.y * canvasHeight;

    ctx.beginPath();
    if (idx === 8 || idx === 4) {
      // Key fingertips (Index & Thumb)
      ctx.arc(x, y, 9, 0, 2 * Math.PI);
      ctx.fillStyle = handPos.isPinching ? '#22c55e' : '#eab308';
    } else {
      ctx.arc(x, y, 4, 0, 2 * Math.PI);
      ctx.fillStyle = '#06b6d4';
    }
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // 3. Draw Pinch Connection Line between Index & Thumb
  const thumbX = handPos.thumbTip.x * canvasWidth;
  const thumbY = handPos.thumbTip.y * canvasHeight;
  const indexX = handPos.indexTip.x * canvasWidth;
  const indexY = handPos.indexTip.y * canvasHeight;

  ctx.beginPath();
  ctx.moveTo(thumbX, thumbY);
  ctx.lineTo(indexX, indexY);
  ctx.lineWidth = handPos.isPinching ? 5 : 2;
  ctx.strokeStyle = handPos.isPinching ? '#22c55e' : handPos.pinchDistance < pinchThreshold + 0.05 ? '#f59e0b' : 'rgba(255, 255, 255, 0.4)';
  ctx.setLineDash(handPos.isPinching ? [] : [4, 4]);
  ctx.stroke();
  ctx.setLineDash([]);

  // 4. Draw Index Fingertip Halo / Cursor
  const cursorX = handPos.x * canvasWidth;
  const cursorY = handPos.y * canvasHeight;

  // Pulsing Outer Ring
  ctx.beginPath();
  ctx.arc(cursorX, cursorY, handPos.isPinching ? 28 : 22, 0, 2 * Math.PI);
  ctx.fillStyle = handPos.isPinching ? 'rgba(34, 197, 94, 0.25)' : 'rgba(245, 158, 11, 0.2)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cursorX, cursorY, handPos.isPinching ? 20 : 15, 0, 2 * Math.PI);
  ctx.strokeStyle = handPos.isPinching ? '#22c55e' : '#f59e0b';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Center Target Dot
  ctx.beginPath();
  ctx.arc(cursorX, cursorY, 5, 0, 2 * Math.PI);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  // Pinch Status Label Badge floating above index finger
  ctx.font = 'bold 13px Fredoka, sans-serif';
  ctx.textAlign = 'center';

  const labelText = handPos.isPinching ? '🤌 PINCH (DENGGANG)' : '👆 JARI TELUNJUK';
  const labelY = Math.max(25, cursorY - 30);

  // Background badge
  const textWidth = ctx.measureText(labelText).width;
  ctx.fillStyle = handPos.isPinching ? 'rgba(22, 101, 52, 0.85)' : 'rgba(15, 23, 42, 0.8)';
  ctx.roundRect(cursorX - textWidth / 2 - 8, labelY - 14, textWidth + 16, 22, 11);
  ctx.fill();

  ctx.fillStyle = handPos.isPinching ? '#4ade80' : '#fde047';
  ctx.fillText(labelText, cursorX, labelY);
}
