import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DECK_CONFIG,
  type QuizAnswerLetter,
  type QuizGroupConfig,
  type QuizQuestionItem,
  type QuizScanResultsMap
} from '../config/deckConfig';
import { ArucoFrameScanner, type ScannedCardOverlay } from '../engine/arucoScanner';
import { formatMobileTime, MOBILE_CONFIG } from './mobileConfig';

const STORAGE_DEVICE_KEY = 'bai17_mobile_webcam_device_id';
const LETTERS: QuizAnswerLetter[] = ['A', 'B', 'C', 'D'];

interface CameraDeviceOption {
  deviceId: string;
  label: string;
}

function getMobileCameraError(err: unknown): string {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return 'Safari iOS hoặc kết nối hiện tại chưa cấp quyền mở camera (cần HTTPS). Bạn vẫn có thể bấm chọn đáp án A/B/C/D thủ công ngay trên màn hình.';
  }
  const name = err instanceof DOMException ? err.name : '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Bạn đã từ chối quyền Camera. Hãy vào Cài đặt Safari -> Camera để cho phép, hoặc quay lại bấm chọn đáp án thủ công.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'Không tìm thấy camera khả dụng trên thiết bị. Hãy dùng chế độ chọn đáp án thủ công.';
  }
  return 'Không thể khởi động camera. Vui lòng thử kết nối lại hoặc chọn đáp án thủ công.';
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

interface MobileCameraScannerSheetProps {
  open: boolean;
  groupLabel: string;
  questionContext?: string;
  quizIdx: number;
  totalQuestions: number;
  question: QuizQuestionItem;
  locked: boolean;
  totalDesks: number;
  onChangeTotalDesks: (next: number) => void;
  confirmedAnswers: Record<number, QuizAnswerLetter>;
  onUpdateAnswers: (next: Record<number, QuizAnswerLetter>) => void;
  onClearCurrentQuestion: () => void;
  onLockAndFinish: () => void;
  onUnlockCurrentQuestion: () => void;
  onSelectQuestion: (nextIdx: number) => void;
  onClose: () => void;
}

function MobileCameraScannerSheet({
  open,
  groupLabel,
  questionContext,
  quizIdx,
  totalQuestions,
  question,
  locked,
  totalDesks,
  onChangeTotalDesks,
  confirmedAnswers,
  onUpdateAnswers,
  onClearCurrentQuestion,
  onLockAndFinish,
  onUnlockCurrentQuestion,
  onSelectQuestion,
  onClose
}: MobileCameraScannerSheetProps) {
  const maxDesks = DECK_CONFIG.webcamQuizConfig.maxDesks;
  const hideByDefault = DECK_CONFIG.webcamQuizConfig.hideChoicesWhileScanning;

  const [devices, setDevices] = useState<CameraDeviceOption[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_DEVICE_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [cameraStatus, setCameraStatus] = useState<'connecting' | 'ready' | 'error'>('connecting');
  const [cameraError, setCameraError] = useState<string>('');
  const [retryToken, setRetryToken] = useState(0);

  const [isScanning, setIsScanning] = useState<boolean>(() => !locked);
  const [testMode, setTestMode] = useState(false);
  const [contrastBoost, setContrastBoost] = useState(false);
  const [showLiveStats, setShowLiveStats] = useState<boolean>(() => !hideByDefault);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const procCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scannerRef = useRef<ArucoFrameScanner | null>(null);
  const overlaysRef = useRef<ScannedCardOverlay[]>([]);
  const lastDetectAtRef = useRef(0);

  const confirmedRef = useRef(confirmedAnswers);
  confirmedRef.current = confirmedAnswers;
  const isScanningRef = useRef(isScanning);
  isScanningRef.current = isScanning;
  const lockedRef = useRef(locked);
  lockedRef.current = locked;
  const testModeRef = useRef(testMode);
  testModeRef.current = testMode;
  const contrastRef = useRef(contrastBoost);
  contrastRef.current = contrastBoost;
  const onUpdateRef = useRef(onUpdateAnswers);
  onUpdateRef.current = onUpdateAnswers;

  useEffect(() => {
    if (!scannerRef.current) {
      scannerRef.current = new ArucoFrameScanner({
        maxDeskId: totalDesks,
        confirmFrames: DECK_CONFIG.webcamQuizConfig.confirmFrames,
        dictionaryName: DECK_CONFIG.webcamQuizConfig.dictionaryName
      });
    } else {
      scannerRef.current.setMaxDeskId(totalDesks);
    }
  }, [totalDesks]);

  useEffect(() => {
    scannerRef.current?.resetStreaks();
    overlaysRef.current = [];
    setIsScanning(!locked);
  }, [quizIdx, locked]);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    if (!open) {
      stopStream();
      return;
    }

    let cancelled = false;

    async function startCamera() {
      stopStream();
      overlaysRef.current = [];
      setCameraStatus('connecting');
      setCameraError('');

      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setCameraStatus('error');
        setCameraError(getMobileCameraError(null));
        return;
      }

      const buildConstraints = (deviceId: string): MediaStreamConstraints => ({
        video: deviceId
          ? {
              deviceId: { exact: deviceId },
              width: { ideal: 1280 },
              height: { ideal: 720 }
            }
          : {
              facingMode: { ideal: 'environment' },
              width: { ideal: 1280 },
              height: { ideal: 720 }
            },
        audio: false
      });

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia(buildConstraints(selectedDeviceId));
        } catch (firstErr) {
          const errName = firstErr instanceof DOMException ? firstErr.name : '';
          if (selectedDeviceId && (errName === 'OverconstrainedError' || errName === 'NotFoundError')) {
            stream = await navigator.mediaDevices.getUserMedia(buildConstraints(''));
          } else {
            throw firstErr;
          }
        }

        if (cancelled) {
          for (const t of stream.getTracks()) t.stop();
          return;
        }

        streamRef.current = stream;

        const track = stream.getVideoTracks()[0];
        const activeId = track?.getSettings?.().deviceId ?? '';
        if (activeId) {
          try {
            localStorage.setItem(STORAGE_DEVICE_KEY, activeId);
          } catch {
            // Ignore storage errors
          }
          if (activeId !== selectedDeviceId) {
            setSelectedDeviceId(activeId);
          }
        }

        try {
          const all = await navigator.mediaDevices.enumerateDevices();
          if (!cancelled) {
            setDevices(
              all
                .filter((d) => d.kind === 'videoinput')
                .map((d, i) => ({ deviceId: d.deviceId, label: d.label || `Camera ${i + 1}` }))
            );
          }
        } catch {
          // Ignore enumerateDevices errors
        }

        const videoEl = videoRef.current;
        if (videoEl) {
          videoEl.srcObject = stream;
          await videoEl.play().catch(() => {});
        }

        if (!cancelled) {
          setCameraStatus('ready');
        }
      } catch (err) {
        if (!cancelled) {
          setCameraStatus('error');
          setCameraError(getMobileCameraError(err));
        }
      }
    }

    void startCamera();

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [open, selectedDeviceId, retryToken, stopStream]);

  useEffect(() => {
    if (!open || cameraStatus !== 'ready') return;
    let rafId = 0;

    function tick(now: number) {
      const video = videoRef.current;
      const dispCanvas = displayCanvasRef.current;
      if (!video || !dispCanvas) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        const vw = video.videoWidth;
        const vh = video.videoHeight;

        if (dispCanvas.width !== vw || dispCanvas.height !== vh) {
          dispCanvas.width = vw;
          dispCanvas.height = vh;
        }
        let procCanvas = procCanvasRef.current;
        if (!procCanvas) {
          procCanvas = document.createElement('canvas');
          procCanvasRef.current = procCanvas;
        }
        if (procCanvas.width !== vw || procCanvas.height !== vh) {
          procCanvas.width = vw;
          procCanvas.height = vh;
        }

        const dispCtx = dispCanvas.getContext('2d');
        const procCtx = procCanvas.getContext('2d', { willReadFrequently: true });

        if (dispCtx && procCtx) {
          dispCtx.drawImage(video, 0, 0, vw, vh);

          const shouldDetect = isScanningRef.current && (!lockedRef.current || testModeRef.current);
          if (shouldDetect && now - lastDetectAtRef.current >= 110 && scannerRef.current) {
            lastDetectAtRef.current = now;
            procCtx.drawImage(video, 0, 0, vw, vh);
            const imgData = procCtx.getImageData(0, 0, vw, vh);
            const res = scannerRef.current.processFrame(imgData, confirmedRef.current, {
              contrastBoost: contrastRef.current
            });
            overlaysRef.current = res.detections;
            if (!lockedRef.current && res.changed) {
              confirmedRef.current = res.nextConfirmed;
              onUpdateRef.current(res.nextConfirmed);
            }
          } else if (!shouldDetect) {
            overlaysRef.current = [];
          }

          for (const det of overlaysRef.current) {
            const color = det.confirmed ? '#047857' : '#B45309';
            dispCtx.save();
            dispCtx.strokeStyle = color;
            dispCtx.lineWidth = Math.max(3, Math.round(vw / 240));
            dispCtx.beginPath();
            dispCtx.moveTo(det.corners[0].x, det.corners[0].y);
            dispCtx.lineTo(det.corners[1].x, det.corners[1].y);
            dispCtx.lineTo(det.corners[2].x, det.corners[2].y);
            dispCtx.lineTo(det.corners[3].x, det.corners[3].y);
            dispCtx.closePath();
            dispCtx.stroke();

            const deskText = `Bàn ${String(det.deskId).padStart(2, '0')}`;
            const labelText = testModeRef.current
              ? det.confirmed
                ? `${deskText}: ${det.answer}`
                : `${deskText}: ${det.answer} (${det.streak}/${det.confirmFrames})`
              : det.confirmed
                ? `${deskText} - Đã nhận`
                : `${deskText} (${det.streak}/${det.confirmFrames})`;

            const minX = Math.min(...det.corners.map((c) => c.x));
            const maxX = Math.max(...det.corners.map((c) => c.x));
            const minY = Math.min(...det.corners.map((c) => c.y));
            const fontSize = Math.max(15, Math.round(vw / 38));
            dispCtx.font = `800 ${fontSize}px "Be Vietnam Pro", sans-serif`;
            const w = dispCtx.measureText(labelText).width + fontSize * 1.1;
            const h = fontSize * 1.5;
            const px = Math.max(4, Math.min(vw - w - 4, (minX + maxX) / 2 - w / 2));
            const py = Math.max(4, minY - h - 6);

            dispCtx.fillStyle = color;
            drawRoundedRect(dispCtx, px, py, w, h, 7);
            dispCtx.fill();

            dispCtx.fillStyle = '#FFFFFF';
            dispCtx.textAlign = 'center';
            dispCtx.textBaseline = 'middle';
            dispCtx.fillText(labelText, px + w / 2, py + h / 2 + 1);
            dispCtx.restore();
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    }

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, cameraStatus]);

  const stats = useMemo(() => {
    const counts: Record<QuizAnswerLetter, number> = { A: 0, B: 0, C: 0, D: 0 };
    let scannedCount = 0;
    let correctCount = 0;
    const correctLetter = LETTERS[question.ans];
    for (let d = 1; d <= totalDesks; d++) {
      const a = confirmedAnswers[d];
      if (!a) continue;
      scannedCount++;
      counts[a]++;
      if (a === correctLetter) correctCount++;
    }
    const maxCount = Math.max(1, counts.A, counts.B, counts.C, counts.D);
    const correctPct = scannedCount > 0 ? Math.round((correctCount / scannedCount) * 100) : 0;
    return { counts, scannedCount, correctCount, correctPct, maxCount, correctLetter };
  }, [confirmedAnswers, totalDesks, question.ans]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quét camera di động"
      className="fixed inset-0 z-50 bg-[#F8FAFC] flex flex-col overflow-hidden"
    >
      <video ref={videoRef} playsInline muted className="absolute w-px h-px opacity-0 pointer-events-none" />

      {/* Top Header */}
      <div className="mobile-shell-header pb-2.5 bg-white border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <div className="text-[12px] font-extrabold text-[#1D4ED8] uppercase">
            {groupLabel} · Câu {quizIdx + 1}/{totalQuestions}
          </div>
          <div className="text-[14px] font-extrabold text-[#0F172A] truncate">{question.q}</div>
        </div>
        <button
          type="button"
          onClick={() => {
            stopStream();
            onClose();
          }}
          className="min-h-[44px] px-4 rounded-xl bg-slate-100 border border-slate-300 text-[#0F172A] text-[14px] font-extrabold shrink-0"
        >
          Đóng
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="mobile-shell-scroll py-3 space-y-3">
        {questionContext && (
          <div className="rounded-xl bg-[#F1F5F9] border border-slate-200 px-3 py-2 text-[13px] font-bold text-slate-800">
            {questionContext}
          </div>
        )}

        {/* Camera Viewport */}
        <div className="w-full aspect-[4/3] bg-slate-900 rounded-2xl border border-slate-300 relative overflow-hidden flex items-center justify-center">
          {cameraStatus === 'error' ? (
            <div className="p-4 bg-white rounded-xl m-3 text-center space-y-3">
              <div className="text-[15px] font-extrabold text-[#B91C1C]">Không thể mở Camera</div>
              <p className="text-[13px] font-medium text-slate-700 leading-snug">{cameraError}</p>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setRetryToken((t) => t + 1)}
                  className="min-h-[44px] px-4 rounded-xl bg-[#1D4ED8] text-white text-[13px] font-extrabold"
                >
                  Thử lại
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopStream();
                    onClose();
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-slate-100 border border-slate-300 text-slate-900 text-[13px] font-extrabold"
                >
                  Chọn thủ công
                </button>
              </div>
            </div>
          ) : (
            <>
              <canvas ref={displayCanvasRef} className="w-full h-full object-contain" />
              {cameraStatus === 'connecting' && (
                <div className="absolute inset-0 bg-slate-900/75 flex items-center justify-center">
                  <span className="px-4 py-2 rounded-xl bg-white text-slate-900 text-[14px] font-extrabold">
                    Đang kết nối camera...
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Camera Controls */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3 space-y-2.5">
          <div className="flex items-center gap-2">
            <select
              aria-label="Chọn camera"
              value={selectedDeviceId}
              onChange={(e) => setSelectedDeviceId(e.target.value)}
              className="flex-1 min-w-0 min-h-[44px] px-3 rounded-xl bg-slate-50 border border-slate-300 text-[16px] font-semibold text-slate-900"
            >
              {devices.length === 0 ? (
                <option value="">Camera sau mặc định</option>
              ) : (
                devices.map((d) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label}
                  </option>
                ))
              )}
            </select>

            <button
              type="button"
              disabled={locked && !testMode}
              onClick={() => setIsScanning((s) => !s)}
              className={`min-h-[44px] px-4 rounded-xl text-[14px] font-extrabold shrink-0 ${
                locked && !testMode
                  ? 'bg-slate-200 text-slate-400'
                  : isScanning
                    ? 'bg-[#B45309] text-white'
                    : 'bg-[#047857] text-white'
              }`}
            >
              {isScanning ? 'Tạm dừng' : 'Quét'}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setContrastBoost((v) => !v)}
              className={`min-h-[44px] rounded-xl border text-[12px] font-extrabold px-2 ${
                contrastBoost
                  ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                  : 'bg-slate-50 border-slate-300 text-slate-800'
              }`}
            >
              Tương phản: {contrastBoost ? 'Bật' : 'Tắt'}
            </button>
            <button
              type="button"
              onClick={() => setTestMode((v) => !v)}
              className={`min-h-[44px] rounded-xl border text-[12px] font-extrabold px-2 ${
                testMode
                  ? 'bg-[#B45309] border-[#B45309] text-white'
                  : 'bg-slate-50 border-slate-300 text-slate-800'
              }`}
            >
              Thử thẻ: {testMode ? 'Bật' : 'Tắt'}
            </button>
            <button
              type="button"
              onClick={() => {
                scannerRef.current?.resetStreaks();
                overlaysRef.current = [];
                onClearCurrentQuestion();
              }}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white text-[#B91C1C] text-[12px] font-extrabold px-2"
            >
              Xóa câu này
            </button>
          </div>
        </div>

        {/* Desk Counter + Grid */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[20px] font-extrabold text-[#0F172A] tabular-nums">
              Đã quét: <span className="text-[#1D4ED8]">{stats.scannedCount}</span> / {totalDesks} bàn
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Giảm sĩ số bàn"
                onClick={() => onChangeTotalDesks(Math.max(1, totalDesks - 1))}
                className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-300 font-extrabold text-[18px]"
              >
                -
              </button>
              <button
                type="button"
                aria-label="Tăng sĩ số bàn"
                onClick={() => onChangeTotalDesks(Math.min(maxDesks, totalDesks + 1))}
                className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-300 font-extrabold text-[18px]"
              >
                +
              </button>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-1.5">
            {Array.from({ length: totalDesks }, (_, i) => i + 1).map((deskId) => {
              const chosen = confirmedAnswers[deskId];
              const isRight = chosen !== undefined && chosen === stats.correctLetter;
              const cls =
                chosen === undefined
                  ? 'bg-[#F1F5F9] border-slate-300 text-slate-500'
                  : locked
                    ? isRight
                      ? 'bg-[#047857] border-[#047857] text-white'
                      : 'bg-[#B91C1C] border-[#B91C1C] text-white'
                    : 'bg-[#1D4ED8] border-[#1D4ED8] text-white';
              return (
                <div
                  key={deskId}
                  className={`h-9 rounded-lg border font-mono text-[12px] font-extrabold flex items-center justify-center tabular-nums ${cls}`}
                >
                  {locked && chosen ? `${String(deskId).padStart(2, '0')}:${chosen}` : String(deskId).padStart(2, '0')}
                </div>
              );
            })}
          </div>
        </div>

        {/* 4-Column Bar Chart */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[14px] font-extrabold text-slate-800">Thống kê A / B / C / D</span>
            {!locked && (
              <button
                type="button"
                onClick={() => setShowLiveStats((v) => !v)}
                className="min-h-[38px] px-3 rounded-lg bg-slate-100 border border-slate-300 text-[12px] font-bold text-slate-800"
              >
                {showLiveStats ? 'Ẩn khi quét' : 'Hiện khi quét'}
              </button>
            )}
          </div>

          {!locked && !showLiveStats ? (
            <div className="rounded-xl bg-slate-50 border border-dashed border-slate-300 p-3 text-center text-[13px] font-semibold text-slate-600">
              Đang ẩn biểu đồ đáp án khi quét để giữ công bằng.
            </div>
          ) : (
            <div className="space-y-2">
              {locked && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-300 px-3 py-2 flex items-center justify-between text-[13px] font-extrabold">
                  <span className="text-[#047857]">Đáp án đúng: {stats.correctLetter}</span>
                  <span className="text-[#0F172A] tabular-nums">
                    {stats.correctCount}/{stats.scannedCount} bàn ({stats.correctPct}%)
                  </span>
                </div>
              )}
              <div className="grid grid-cols-4 gap-2 items-end pt-2">
                {LETTERS.map((l) => {
                  const c = stats.counts[l];
                  const h = stats.scannedCount > 0 ? Math.max(10, Math.round((c / stats.maxCount) * 100)) : 8;
                  const isCorrectCol = locked && l === stats.correctLetter;
                  return (
                    <div key={l} className="flex flex-col items-center gap-1">
                      <span className="text-[12px] font-extrabold tabular-nums">{c}</span>
                      <div className="w-full h-20 bg-slate-100 rounded-lg p-1 flex items-end">
                        <div
                          className={`w-full rounded ${isCorrectCol ? 'bg-[#047857]' : 'bg-[#1D4ED8]'}`}
                          style={{ height: `${h}%` }}
                        />
                      </div>
                      <span
                        className={`w-full py-0.5 rounded text-center text-[13px] font-extrabold ${
                          isCorrectCol ? 'bg-[#047857] text-white' : 'bg-slate-200 text-slate-900'
                        }`}
                      >
                        {l}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Action Footer */}
      <div className="mobile-shell-thumbbar pt-2.5 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0">
        {!locked ? (
          <button
            type="button"
            onClick={() => {
              setIsScanning(false);
              setShowLiveStats(true);
              onLockAndFinish();
            }}
            className="w-full min-h-[48px] rounded-xl bg-[#1D4ED8] text-white text-[16px] font-extrabold"
          >
            Dừng quét & Chốt đáp án
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                onUnlockCurrentQuestion();
                setIsScanning(true);
              }}
              className="flex-1 min-h-[46px] rounded-xl bg-white border border-slate-300 text-[#0F172A] text-[14px] font-extrabold"
            >
              Quét lại
            </button>
            {quizIdx < totalQuestions - 1 ? (
              <button
                type="button"
                onClick={() => onSelectQuestion(quizIdx + 1)}
                className="flex-1 min-h-[46px] rounded-xl bg-[#047857] text-white text-[14px] font-extrabold"
              >
                Sang Câu {quizIdx + 2}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  stopStream();
                  onClose();
                }}
                className="flex-1 min-h-[46px] rounded-xl bg-[#1D4ED8] text-white text-[14px] font-extrabold"
              >
                Về slide
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function MobileScoreboardSheet({
  open,
  totalDesks,
  quizScanResults,
  onClearAllResults,
  onClose
}: {
  open: boolean;
  totalDesks: number;
  quizScanResults: QuizScanResultsMap;
  onClearAllResults: () => void;
  onClose: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) setConfirmReset(false);
  }, [open]);

  const summary = useMemo(() => {
    const slots = [
      ...DECK_CONFIG.quizGroups.practice.questions.map((q, idx) => ({
        key: `practice-${idx}`,
        label: `LT${idx + 1}`,
        groupId: 'practice' as const,
        correctLetter: LETTERS[q.ans]
      })),
      ...DECK_CONFIG.quizGroups.application.questions.map((q, idx) => ({
        key: `application-${idx}`,
        label: `VD${idx + 1}`,
        groupId: 'application' as const,
        correctLetter: LETTERS[q.ans]
      }))
    ];

    const rows: Array<{
      deskId: number;
      practiceCorrect: number;
      applicationCorrect: number;
      totalCorrect: number;
      answeredCount: number;
      cells: Array<{ label: string; chosen: QuizAnswerLetter | null; isCorrect: boolean }>;
    }> = [];

    for (let deskId = 1; deskId <= totalDesks; deskId++) {
      let practiceCorrect = 0;
      let applicationCorrect = 0;
      let answeredCount = 0;
      const cells: Array<{ label: string; chosen: QuizAnswerLetter | null; isCorrect: boolean }> = [];

      for (const s of slots) {
        const chosen = quizScanResults[s.key]?.[deskId] ?? null;
        const isCorrect = chosen !== null && chosen === s.correctLetter;
        if (chosen !== null) {
          answeredCount++;
          if (isCorrect) {
            if (s.groupId === 'practice') practiceCorrect++;
            else applicationCorrect++;
          }
        }
        cells.push({ label: s.label, chosen, isCorrect });
      }

      if (answeredCount > 0) {
        rows.push({
          deskId,
          practiceCorrect,
          applicationCorrect,
          totalCorrect: practiceCorrect + applicationCorrect,
          answeredCount,
          cells
        });
      }
    }

    rows.sort((a, b) => {
      if (b.totalCorrect !== a.totalCorrect) return b.totalCorrect - a.totalCorrect;
      if (b.answeredCount !== a.answeredCount) return b.answeredCount - a.answeredCount;
      return a.deskId - b.deskId;
    });

    const topScore = rows.length > 0 ? rows[0].totalCorrect : 0;
    return { rows, topScore, maxScore: slots.length };
  }, [quizScanResults, totalDesks]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bảng điểm các bàn"
      className="fixed inset-0 z-50 bg-slate-900/60 flex flex-col justify-end"
    >
      <div className="bg-white rounded-t-3xl border-t border-slate-300 max-h-[88dvh] flex flex-col overflow-hidden">
        <div className="px-4 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[17px] font-extrabold text-[#0F172A]">Bảng điểm bàn (HĐ 3 & 4)</h2>
            <p className="text-[12px] font-semibold text-slate-600">
              Tổng hợp {summary.maxScore} câu trắc nghiệm quét webcam
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 rounded-xl bg-slate-200 text-[#0F172A] text-[14px] font-extrabold"
          >
            Đóng
          </button>
        </div>

        <div className="mobile-shell-scroll mobile-shell-sheet py-3 space-y-3">
          {summary.rows.length > 0 && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-bold text-slate-700">
                Tham gia: {summary.rows.length}/{totalDesks} bàn · Cao nhất: {summary.topScore}/{summary.maxScore}
              </span>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="min-h-[40px] px-3 rounded-xl border border-red-300 bg-red-50 text-[#B91C1C] text-[12px] font-extrabold"
                >
                  Xóa hết
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllResults();
                      setConfirmReset(false);
                    }}
                    className="min-h-[40px] px-3 rounded-xl bg-[#B91C1C] text-white text-[12px] font-extrabold"
                  >
                    Xác nhận
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[40px] px-3 rounded-xl bg-slate-100 text-slate-800 text-[12px] font-bold"
                  >
                    Hủy
                  </button>
                </div>
              )}
            </div>
          )}

          {summary.rows.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-[14px] font-semibold text-slate-600">
              Chưa có dữ liệu quét webcam từ các bàn.
            </div>
          ) : (
            <div className="space-y-2.5">
              {summary.rows.map((row, idx) => {
                const isTop = summary.topScore > 0 && row.totalCorrect === summary.topScore;
                return (
                  <div
                    key={row.deskId}
                    className={`rounded-2xl border p-3.5 space-y-2 ${
                      isTop ? 'bg-emerald-50/70 border-[#047857]' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[16px] font-extrabold text-[#0F172A]">
                        #{idx + 1} · Bàn {String(row.deskId).padStart(2, '0')}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-lg font-mono text-[14px] font-extrabold ${
                          isTop ? 'bg-[#047857] text-white' : 'bg-blue-50 text-[#1D4ED8]'
                        }`}
                      >
                        {row.totalCorrect}/{summary.maxScore} đúng
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {row.cells.map((c) => (
                        <span
                          key={c.label}
                          className={`px-2 py-0.5 rounded font-mono text-[11px] font-extrabold ${
                            c.chosen === null
                              ? 'bg-slate-100 text-slate-400'
                              : c.isCorrect
                                ? 'bg-[#047857] text-white'
                                : 'bg-[#B91C1C] text-white'
                          }`}
                        >
                          {c.label}:{c.chosen ?? '-'}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export interface MobileQuizViewProps {
  group: QuizGroupConfig;
  step: number;
  setStep: (step: number) => void;
  runShell: (lines: string[], resetFirst?: boolean) => void;
  timerRemaining: number;
  timerRunning: boolean;
  toggleTimer: () => void;
  resetTimer: () => void;
  scannerOpen: boolean;
  onOpenScanner: () => void;
  onCloseScanner: () => void;
  onOpenScoreboard: () => void;
  onOpenPrintModal: () => void;
  totalDesks: number;
  onChangeTotalDesks: (nextTotal: number) => void;
  quizScanResults: QuizScanResultsMap;
  onUpdateQuizScanResults: (resultKey: string, next: Record<number, QuizAnswerLetter>) => void;
  onClearQuizScanResults: (resultKey: string) => void;
}

export function MobileQuizView({
  group,
  step,
  setStep,
  runShell,
  timerRemaining,
  timerRunning,
  toggleTimer,
  resetTimer,
  scannerOpen,
  onOpenScanner,
  onCloseScanner,
  onOpenScoreboard,
  onOpenPrintModal,
  totalDesks,
  onChangeTotalDesks,
  quizScanResults,
  onUpdateQuizScanResults,
  onClearQuizScanResults
}: MobileQuizViewProps) {
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const quizIdx = Math.min(group.questions.length - 1, Math.floor(step / 2));
  const locked = step % 2 === 1;
  const item = group.questions[quizIdx];
  const resultKey = `${group.id}-${quizIdx}`;
  const currentAnswers = quizScanResults[resultKey] ?? {};

  const prevIdxRef = useRef(quizIdx);
  useEffect(() => {
    setSelectedOpt(null);
    if (prevIdxRef.current !== quizIdx) {
      prevIdxRef.current = quizIdx;
      resetTimer();
    }
  }, [quizIdx, resetTimer]);

  const scanStats = useMemo(() => {
    const counts: [number, number, number, number] = [0, 0, 0, 0];
    let scannedCount = 0;
    let correctCount = 0;
    const correctLetter = LETTERS[item.ans];

    for (let d = 1; d <= totalDesks; d++) {
      const a = currentAnswers[d];
      if (!a) continue;
      scannedCount++;
      const idx = LETTERS.indexOf(a);
      if (idx >= 0) counts[idx]++;
      if (a === correctLetter) correctCount++;
    }

    const correctPct = scannedCount > 0 ? Math.round((correctCount / scannedCount) * 100) : 0;
    return { counts, scannedCount, correctCount, correctPct };
  }, [currentAnswers, totalDesks, item.ans]);

  return (
    <div className="flex flex-col gap-3.5">
      <h1 className="text-[22px] font-extrabold text-[#0F172A] leading-tight pb-2 border-b border-slate-200">
        {group.title}
      </h1>

      {/* Horizontal Question Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {group.questions.map((_, idx) => {
          const active = idx === quizIdx;
          const hasData = Object.keys(quizScanResults[`${group.id}-${idx}`] ?? {}).length > 0;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setStep(idx * 2)}
              className={`min-h-[44px] px-3.5 rounded-xl border text-[14px] font-extrabold flex items-center gap-1.5 shrink-0 ${
                active
                  ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                  : 'bg-white border-slate-300 text-slate-800'
              }`}
            >
              <span>Câu {idx + 1}</span>
              {hasData && (
                <span
                  className={`w-2 h-2 rounded-full ${active ? 'bg-emerald-300' : 'bg-[#047857]'}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Optional Application Context Banner */}
      {group.contextBanner && (
        <div className="rounded-xl bg-[#F1F5F9] border border-slate-200 px-3.5 py-2.5 text-[14px] font-bold text-slate-800 leading-snug">
          {group.contextBanner}
        </div>
      )}

      {/* Timer Strip */}
      <div className="rounded-2xl bg-white border border-slate-200 p-3 flex items-center justify-between gap-2">
        <span
          className={`px-3 py-1 rounded-xl border font-mono text-[20px] font-extrabold tabular-nums ${
            timerRemaining <= 5
              ? 'bg-red-50 text-[#B91C1C] border-red-300'
              : 'bg-amber-50 text-[#B45309] border-amber-300'
          }`}
        >
          {formatMobileTime(timerRemaining)}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTimer}
            className="min-h-[44px] px-4 rounded-xl bg-[#1D4ED8] text-white text-[14px] font-extrabold"
          >
            {timerRunning ? 'Dừng' : 'Chạy'}
          </button>
          <button
            type="button"
            onClick={resetTimer}
            className="min-h-[44px] px-3.5 rounded-xl bg-slate-100 border border-slate-300 text-slate-800 text-[14px] font-bold"
          >
            Đặt lại
          </button>
        </div>
      </div>

      {/* Question Prompt */}
      <p className="text-[20px] font-extrabold text-[#0F172A] leading-[1.3]">
        <span className="text-[#1D4ED8] mr-1.5">
          Câu {quizIdx + 1}/{group.questions.length}:
        </span>
        {item.q}
      </p>

      {/* 1-Column Answer Stack */}
      <div className="flex flex-col gap-2.5">
        {item.opts.map((opt, idx) => {
          const isCorrect = locked && idx === item.ans;
          const isWrong = locked && idx === selectedOpt && idx !== item.ans;
          const isSelected = !locked && idx === selectedOpt;
          const count = scanStats.counts[idx];
          const pct =
            scanStats.scannedCount > 0 ? Math.round((count / scanStats.scannedCount) * 100) : 0;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                if (!locked) setSelectedOpt(idx);
              }}
              className={`w-full min-h-[58px] rounded-2xl border-2 px-4 py-3 text-left flex flex-col gap-2 transition-colors ${
                isCorrect
                  ? 'bg-emerald-50 border-[#047857]'
                  : isWrong
                    ? 'bg-red-50 border-[#B91C1C] opacity-80'
                    : isSelected
                      ? 'bg-blue-50 border-[#1D4ED8]'
                      : 'bg-white border-slate-300'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-[18px] shrink-0 ${
                    isCorrect
                      ? 'bg-[#047857] text-white'
                      : isSelected
                        ? 'bg-[#1D4ED8] text-white'
                        : isWrong
                          ? 'bg-[#B91C1C] text-white'
                          : 'bg-slate-100 text-[#0F172A] border border-slate-300'
                  }`}
                >
                  {LETTERS[idx]}
                </span>
                <span
                  className={`font-mono font-bold text-[#0F172A] break-words leading-snug ${
                    item.codeOptions ? 'text-[15px]' : 'text-[19px]'
                  }`}
                >
                  {opt}
                </span>
              </div>

              {locked && scanStats.scannedCount > 0 && (
                <div className="w-full flex items-center gap-2.5">
                  <div className="flex-1 h-2.5 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isCorrect ? 'bg-[#047857]' : 'bg-[#1D4ED8]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[13px] font-extrabold text-slate-800 tabular-nums shrink-0">
                    {count} bàn ({pct}%)
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Lock / Explanation Block */}
      {!locked ? (
        <button
          type="button"
          onClick={() => setStep(quizIdx * 2 + 1)}
          className="w-full min-h-[48px] rounded-xl bg-[#1D4ED8] text-white text-[17px] font-extrabold"
        >
          Chốt đáp án
        </button>
      ) : (
        <div className="rounded-2xl bg-emerald-50 border-l-4 border-[#047857] p-4 space-y-3">
          <p className="text-[16px] font-bold text-[#0F172A] leading-snug">{item.explain}</p>
          <div className="flex flex-wrap items-center gap-2">
            {scanStats.scannedCount > 0 && (
              <span className="px-3 py-1.5 rounded-xl bg-[#047857] text-white text-[13px] font-extrabold tabular-nums">
                Đúng: {scanStats.correctCount}/{scanStats.scannedCount} bàn ({scanStats.correctPct}%)
              </span>
            )}
            <button
              type="button"
              onClick={() => runShell(item.shell, true)}
              className="min-h-[44px] px-4 rounded-xl bg-[#0F172A] text-white text-[14px] font-extrabold"
            >
              Chạy kiểm chứng Python
            </button>
          </div>
        </div>
      )}

      {/* Action Tool Row */}
      <div className="grid grid-cols-3 gap-2 pt-1">
        {DECK_CONFIG.webcamQuizConfig.enabled && MOBILE_CONFIG.enableSafariCameraScanner && (
          <button
            type="button"
            onClick={onOpenScanner}
            className="min-h-[46px] rounded-xl bg-blue-50 border border-blue-300 text-[#1D4ED8] text-[13px] font-extrabold px-2"
          >
            Quét Camera
          </button>
        )}
        <button
          type="button"
          onClick={onOpenScoreboard}
          className="min-h-[46px] rounded-xl bg-emerald-50 border border-emerald-300 text-[#047857] text-[13px] font-extrabold px-2"
        >
          Bảng điểm bàn
        </button>
        <button
          type="button"
          onClick={onOpenPrintModal}
          className="min-h-[46px] rounded-xl bg-white border border-slate-300 text-slate-800 text-[13px] font-extrabold px-2"
        >
          In thẻ bàn
        </button>
      </div>

      <MobileCameraScannerSheet
        open={scannerOpen}
        groupLabel={group.shortLabel}
        questionContext={group.contextBanner}
        quizIdx={quizIdx}
        totalQuestions={group.questions.length}
        question={item}
        locked={locked}
        totalDesks={totalDesks}
        onChangeTotalDesks={onChangeTotalDesks}
        confirmedAnswers={currentAnswers}
        onUpdateAnswers={(next) => onUpdateQuizScanResults(resultKey, next)}
        onClearCurrentQuestion={() => onClearQuizScanResults(resultKey)}
        onLockAndFinish={() => setStep(quizIdx * 2 + 1)}
        onUnlockCurrentQuestion={() => setStep(quizIdx * 2)}
        onSelectQuestion={(nextIdx) => setStep(nextIdx * 2)}
        onClose={onCloseScanner}
      />
    </div>
  );
}
