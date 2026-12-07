import { AR, type ArucoDetector, type ArucoDictionary, type ArucoMarker, type ArucoPoint } from 'js-aruco2';
import 'js-aruco2/src/dictionaries/aruco_4x4_1000.js';
import { DECK_CONFIG, type QuizAnswerLetter } from '../config/deckConfig';

export interface EdgeMidpoints {
  A: ArucoPoint;
  B: ArucoPoint;
  C: ArucoPoint;
  D: ArucoPoint;
}

export interface RawCardDetection {
  deskId: number;
  answer: QuizAnswerLetter;
  corners: [ArucoPoint, ArucoPoint, ArucoPoint, ArucoPoint];
  edgeMidpoints: EdgeMidpoints;
  hammingDistance: number;
}

export interface ScannedCardOverlay extends RawCardDetection {
  streak: number;
  confirmFrames: number;
  confirmed: boolean;
}

export interface FrameProcessResult {
  detections: ScannedCardOverlay[];
  newlyConfirmed: Array<{ deskId: number; answer: QuizAnswerLetter }>;
  nextConfirmed: Record<number, QuizAnswerLetter>;
  changed: boolean;
}

interface StreakState {
  answer: QuizAnswerLetter;
  streak: number;
  lastSeenFrame: number;
}

const dictionaryCache = new Map<string, ArucoDictionary>();

/**
 * Ensures the requested ArUco dictionary is initialized with fast Hamming threshold `tau = 2`
 * (allowing up to 1-bit error correction without expensive O(N^2) startup calculation).
 */
export function ensureDictionary(
  dictionaryName: string = DECK_CONFIG.webcamQuizConfig.dictionaryName
): ArucoDictionary {
  const cached = dictionaryCache.get(dictionaryName);
  if (cached) return cached;

  const def = AR.DICTIONARIES[dictionaryName];
  if (!def) {
    throw new Error(`Không tìm thấy từ điển ArUco "${dictionaryName}".`);
  }
  if (def.tau == null) {
    def.tau = 2;
  }

  const dict = new AR.Dictionary(dictionaryName);
  dictionaryCache.set(dictionaryName, dict);
  return dict;
}

/**
 * Returns the 4x4 binary bit matrix (`0` = black cell, `1` = white cell) for a desk card ID (1..40).
 */
export function getArucoBitMatrix(
  deskId: number,
  dictionaryName: string = DECK_CONFIG.webcamQuizConfig.dictionaryName
): number[][] {
  const maxDesks = DECK_CONFIG.webcamQuizConfig.maxDesks;
  if (!Number.isInteger(deskId) || deskId < 1 || deskId > maxDesks) {
    throw new Error(`Mã bàn phải nằm trong khoảng 1..${maxDesks}, nhận được ${deskId}.`);
  }

  const dict = ensureDictionary(dictionaryName);
  const code = dict.codeList[deskId];
  const innerSize = dict.markSize - 2;
  if (!code || code.length !== innerSize * innerSize) {
    throw new Error(`Mã ArUco cho bàn ${deskId} không hợp lệ.`);
  }

  const grid: number[][] = [];
  for (let r = 0; r < innerSize; r++) {
    const row: number[] = [];
    for (let c = 0; c < innerSize; c++) {
      row.push(code[r * innerSize + c] === '1' ? 1 : 0);
    }
    grid.push(row);
  }
  return grid;
}

/**
 * Generates an SVG string for the given desk ID using the shared ArUco dictionary.
 */
export function generateArucoMarkerSvg(
  deskId: number,
  dictionaryName: string = DECK_CONFIG.webcamQuizConfig.dictionaryName
): string {
  const maxDesks = DECK_CONFIG.webcamQuizConfig.maxDesks;
  if (!Number.isInteger(deskId) || deskId < 1 || deskId > maxDesks) {
    throw new Error(`Mã bàn phải nằm trong khoảng 1..${maxDesks}, nhận được ${deskId}.`);
  }
  const dict = ensureDictionary(dictionaryName);
  return dict.generateSVG(deskId);
}

function edgeLength(p1: ArucoPoint, p2: ArucoPoint): number {
  return Math.hypot(p2.x - p1.x, p2.y - p1.y);
}

function markerPerimeter(corners: [ArucoPoint, ArucoPoint, ArucoPoint, ArucoPoint]): number {
  return (
    edgeLength(corners[0], corners[1]) +
    edgeLength(corners[1], corners[2]) +
    edgeLength(corners[2], corners[3]) +
    edgeLength(corners[3], corners[0])
  );
}

/**
 * Determines the selected answer ('A' | 'B' | 'C' | 'D') from the 4 unmirrored clockwise corners
 * returned by js-aruco2 (`0->1` = A, `1->2` = B, `2->3` = C, `3->0` = D).
 * Rejects cards tilted near ~45 degrees where the top edge is ambiguous.
 */
export function determineAnswerFromCorners(
  corners: [ArucoPoint, ArucoPoint, ArucoPoint, ArucoPoint]
): { answer: QuizAnswerLetter; edgeMidpoints: EdgeMidpoints } | null {
  const edgeMidpoints: EdgeMidpoints = {
    A: { x: (corners[0].x + corners[1].x) / 2, y: (corners[0].y + corners[1].y) / 2 },
    B: { x: (corners[1].x + corners[2].x) / 2, y: (corners[1].y + corners[2].y) / 2 },
    C: { x: (corners[2].x + corners[3].x) / 2, y: (corners[2].y + corners[3].y) / 2 },
    D: { x: (corners[3].x + corners[0].x) / 2, y: (corners[3].y + corners[0].y) / 2 }
  };

  const avgEdge = markerPerimeter(corners) / 4;
  if (avgEdge < 8) return null;

  const sorted = (
    [
      ['A', edgeMidpoints.A.y],
      ['B', edgeMidpoints.B.y],
      ['C', edgeMidpoints.C.y],
      ['D', edgeMidpoints.D.y]
    ] as Array<[QuizAnswerLetter, number]>
  ).sort((a, b) => a[1] - b[1]);

  // Reject ~45-degree tilt where top two edge midpoints have nearly identical y
  if ((sorted[1][1] - sorted[0][1]) / avgEdge < 0.12) {
    return null;
  }

  return {
    answer: sorted[0][0],
    edgeMidpoints
  };
}

/**
 * Applies lightweight percentile contrast stretching on RGBA pixels for dim classrooms.
 * Returns a new ImageData buffer without mutating the source pixels.
 */
export function applyContrastBoost(imageData: ImageData): ImageData {
  const { width, height, data } = imageData;
  const hist = new Uint32Array(256);
  let sampleCount = 0;

  // Sample every 4th pixel horizontally and vertically for fast percentile estimation
  for (let y = 0; y < height; y += 4) {
    const rowOffset = y * width * 4;
    for (let x = 0; x < width; x += 4) {
      const idx = rowOffset + x * 4;
      const lum = Math.round(data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114);
      hist[lum]++;
      sampleCount++;
    }
  }

  if (sampleCount === 0) {
    return new ImageData(new Uint8ClampedArray(data), width, height);
  }

  const lowTarget = Math.floor(sampleCount * 0.02);
  const highTarget = Math.floor(sampleCount * 0.98);
  let cum = 0;
  let lo = 0;
  let hi = 255;

  for (let i = 0; i < 256; i++) {
    cum += hist[i];
    if (cum >= lowTarget) {
      lo = i;
      break;
    }
  }

  cum = 0;
  for (let i = 0; i < 256; i++) {
    cum += hist[i];
    if (cum >= highTarget) {
      hi = i;
      break;
    }
  }

  const rawSpan = hi - lo;
  if (rawSpan < 12) {
    return new ImageData(new Uint8ClampedArray(data), width, height);
  }

  const span = Math.max(40, rawSpan);
  const lut = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) {
    const scaled = ((i - lo) * 255) / span;
    lut[i] = scaled < 0 ? 0 : scaled > 255 ? 255 : Math.round(scaled);
  }

  const out = new Uint8ClampedArray(data.length);
  for (let i = 0; i < data.length; i += 4) {
    out[i] = lut[data[i]];
    out[i + 1] = lut[data[i + 1]];
    out[i + 2] = lut[data[i + 2]];
    out[i + 3] = data[i + 3];
  }

  return new ImageData(out, width, height);
}

export interface ArucoScannerOptions {
  maxDeskId?: number;
  confirmFrames?: number;
  dictionaryName?: string;
}

/**
 * Stateful ArUco 4x4 scanner with consecutive-frame debouncing and anti-duplicate tracking per deskId.
 */
export class ArucoFrameScanner {
  private readonly detector: ArucoDetector;
  private maxDeskId: number;
  private readonly confirmFrames: number;
  private readonly streaks = new Map<number, StreakState>();
  private frameSeq = 0;

  constructor(options: ArucoScannerOptions = {}) {
    const dictionaryName = options.dictionaryName ?? DECK_CONFIG.webcamQuizConfig.dictionaryName;
    ensureDictionary(dictionaryName);
    this.detector = new AR.Detector({
      dictionaryName,
      maxHammingDistance: 2
    });
    this.maxDeskId = Math.min(
      DECK_CONFIG.webcamQuizConfig.maxDesks,
      Math.max(1, options.maxDeskId ?? DECK_CONFIG.webcamQuizConfig.defaultTotalDesks)
    );
    this.confirmFrames = Math.max(1, options.confirmFrames ?? DECK_CONFIG.webcamQuizConfig.confirmFrames);
  }

  setMaxDeskId(maxDeskId: number): void {
    this.maxDeskId = Math.min(DECK_CONFIG.webcamQuizConfig.maxDesks, Math.max(1, maxDeskId));
  }

  resetStreaks(): void {
    this.streaks.clear();
  }

  detectRaw(imageData: ImageData, options?: { contrastBoost?: boolean }): RawCardDetection[] {
    const input = options?.contrastBoost ? applyContrastBoost(imageData) : imageData;
    const markers = this.detector.detect({
      width: input.width,
      height: input.height,
      data: input.data
    });

    const bestByDesk = new Map<number, { marker: ArucoMarker; answer: QuizAnswerLetter; edgeMidpoints: EdgeMidpoints }>();

    for (const marker of markers) {
      // Ignore ID 0 (background noise guard) and IDs outside configured desk range
      if (marker.id < 1 || marker.id > this.maxDeskId) continue;

      const resolved = determineAnswerFromCorners(marker.corners);
      if (!resolved) continue;

      const existing = bestByDesk.get(marker.id);
      if (!existing) {
        bestByDesk.set(marker.id, { marker, answer: resolved.answer, edgeMidpoints: resolved.edgeMidpoints });
        continue;
      }

      // Prefer lower hamming distance, then larger marker perimeter
      if (
        marker.hammingDistance < existing.marker.hammingDistance ||
        (marker.hammingDistance === existing.marker.hammingDistance &&
          markerPerimeter(marker.corners) > markerPerimeter(existing.marker.corners))
      ) {
        bestByDesk.set(marker.id, { marker, answer: resolved.answer, edgeMidpoints: resolved.edgeMidpoints });
      }
    }

    const results: RawCardDetection[] = [];
    for (const entry of bestByDesk.values()) {
      results.push({
        deskId: entry.marker.id,
        answer: entry.answer,
        corners: entry.marker.corners,
        edgeMidpoints: entry.edgeMidpoints,
        hammingDistance: entry.marker.hammingDistance
      });
    }
    return results;
  }

  processFrame(
    imageData: ImageData,
    confirmedAnswers: Record<number, QuizAnswerLetter>,
    options?: { contrastBoost?: boolean }
  ): FrameProcessResult {
    this.frameSeq += 1;
    const rawDetections = this.detectRaw(imageData, options);
    const seenIds = new Set<number>();

    let changed = false;
    const nextConfirmed: Record<number, QuizAnswerLetter> = { ...confirmedAnswers };
    const newlyConfirmed: Array<{ deskId: number; answer: QuizAnswerLetter }> = [];
    const detections: ScannedCardOverlay[] = [];

    for (const det of rawDetections) {
      seenIds.add(det.deskId);
      const prev = this.streaks.get(det.deskId);
      const isConsecutiveSame =
        prev !== undefined && prev.lastSeenFrame === this.frameSeq - 1 && prev.answer === det.answer;

      const streak = isConsecutiveSame ? Math.min(this.confirmFrames, prev.streak + 1) : 1;
      this.streaks.set(det.deskId, {
        answer: det.answer,
        streak,
        lastSeenFrame: this.frameSeq
      });

      const isConfirmedNow = streak >= this.confirmFrames;
      if (isConfirmedNow && nextConfirmed[det.deskId] !== det.answer) {
        nextConfirmed[det.deskId] = det.answer;
        newlyConfirmed.push({ deskId: det.deskId, answer: det.answer });
        changed = true;
      }

      detections.push({
        ...det,
        streak,
        confirmFrames: this.confirmFrames,
        confirmed: isConfirmedNow && nextConfirmed[det.deskId] === det.answer
      });
    }

    // Clear streaks for desks absent in the current frame so debounce requires consecutive frames
    for (const deskId of this.streaks.keys()) {
      if (!seenIds.has(deskId)) {
        this.streaks.delete(deskId);
      }
    }

    return {
      detections,
      newlyConfirmed,
      nextConfirmed,
      changed
    };
  }
}
