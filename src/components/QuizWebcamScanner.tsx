import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DECK_CONFIG, type QuizAnswerLetter, type QuizQuestionItem } from '../config/deckConfig';
import { ArucoFrameScanner, type ScannedCardOverlay } from '../engine/arucoScanner';

const STORAGE_DEVICE_KEY = 'bai17_webcam_device_id';
const LETTERS: QuizAnswerLetter[] = ['A', 'B', 'C', 'D'];

interface CameraDeviceOption {
  deviceId: string;
  label: string;
}

interface QuizWebcamScannerProps {
  groupLabel?: string;
  questionContext?: string;
  quizIdx: number;
  totalQuestions: number;
  question: QuizQuestionItem;
  locked: boolean;
  totalDesks: number;
  onChangeTotalDesks: (nextTotal: number) => void;
  confirmedAnswers: Record<number, QuizAnswerLetter>;
  allQuestionCounts: Record<number, number>;
  onUpdateAnswers: (next: Record<number, QuizAnswerLetter>) => void;
  onClearCurrentQuestion: () => void;
  onLockAndFinish: () => void;
  onUnlockCurrentQuestion: () => void;
  onSelectQuestion: (nextIdx: number) => void;
  onClose: () => void;
}

function getCameraErrorMessage(err: unknown): string {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return 'Trình duyệt hoặc thiết bị hiện tại (như Safari iOS hoặc kết nối không phải HTTPS) chưa hỗ trợ mở camera trực tiếp. Bạn vẫn có thể bấm chọn đáp án thủ công ngay trên slide.';
  }

  const name = err instanceof DOMException ? err.name : '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Trình duyệt đang chặn quyền truy cập camera. Hãy cấp quyền Camera trên thanh địa chỉ rồi bấm "Thử kết nối lại", hoặc quay lại bấm chọn đáp án thủ công.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'Không tìm thấy webcam trên máy tính. Hãy kiểm tra dây cắm webcam USB rời rồi bấm "Thử kết nối lại", hoặc dùng chế độ trắc nghiệm bấm tay.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Webcam đang được sử dụng bởi một ứng dụng khác (Zoom, Meet, Camera...). Hãy đóng ứng dụng đó rồi bấm "Thử kết nối lại".';
  }
  return 'Không thể khởi động luồng camera. Vui lòng kiểm tra kết nối webcam hoặc sử dụng chế độ bấm chọn đáp án thủ công.';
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

export function QuizWebcamScanner({
  groupLabel,
  questionContext,
  quizIdx,
  totalQuestions,
  question,
  locked,
  totalDesks,
  onChangeTotalDesks,
  confirmedAnswers,
  allQuestionCounts,
  onUpdateAnswers,
  onClearCurrentQuestion,
  onLockAndFinish,
  onUnlockCurrentQuestion,
  onSelectQuestion,
  onClose
}: QuizWebcamScannerProps) {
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
  const [resolutionLabel, setResolutionLabel] = useState<string>('');
  const [retryToken, setRetryToken] = useState<number>(0);

  const [isScanning, setIsScanning] = useState<boolean>(() => !locked);
  const [testMode, setTestMode] = useState<boolean>(false);
  const [contrastBoost, setContrastBoost] = useState<boolean>(false);
  const [showLiveStats, setShowLiveStats] = useState<boolean>(() => !hideByDefault);
  const [showDeskDetails, setShowDeskDetails] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const procCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scannerRef = useRef<ArucoFrameScanner | null>(null);
  const overlaysRef = useRef<ScannedCardOverlay[]>([]);
  const lastDetectAtRef = useRef<number>(0);

  const confirmedAnswersRef = useRef(confirmedAnswers);
  confirmedAnswersRef.current = confirmedAnswers;
  const isScanningRef = useRef(isScanning);
  isScanningRef.current = isScanning;
  const lockedRef = useRef(locked);
  lockedRef.current = locked;
  const testModeRef = useRef(testMode);
  testModeRef.current = testMode;
  const contrastBoostRef = useRef(contrastBoost);
  contrastBoostRef.current = contrastBoost;
  const onUpdateAnswersRef = useRef(onUpdateAnswers);
  onUpdateAnswersRef.current = onUpdateAnswers;

  // Keep scanner instance synced with totalDesks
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

  // Reset streaks and live scan state when switching questions
  useEffect(() => {
    scannerRef.current?.resetStreaks();
    overlaysRef.current = [];
    setIsScanning(!locked);
    setShowDeskDetails(false);
  }, [quizIdx, locked]);

  const stopActiveStream = useCallback(() => {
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

  // Connect camera & populate USB webcam selector
  useEffect(() => {
    let cancelled = false;

    async function initCamera() {
      stopActiveStream();
      overlaysRef.current = [];
      setCameraStatus('connecting');
      setCameraError('');

      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setCameraStatus('error');
        setCameraError(getCameraErrorMessage(null));
        return;
      }

      const buildConstraints = (deviceId: string): MediaStreamConstraints => ({
        video: deviceId
          ? {
              deviceId: { exact: deviceId },
              width: { ideal: 1920 },
              height: { ideal: 1080 }
            }
          : {
              width: { ideal: 1920 },
              height: { ideal: 1080 }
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

        const videoTrack = stream.getVideoTracks()[0];
        const activeDeviceId = videoTrack?.getSettings?.().deviceId ?? '';
        if (activeDeviceId) {
          try {
            localStorage.setItem(STORAGE_DEVICE_KEY, activeDeviceId);
          } catch {
            // Ignore storage errors
          }
          if (activeDeviceId !== selectedDeviceId) {
            setSelectedDeviceId(activeDeviceId);
          }
        }

        try {
          const allDevices = await navigator.mediaDevices.enumerateDevices();
          if (!cancelled) {
            const videoInputs = allDevices
              .filter((d) => d.kind === 'videoinput')
              .map((d, idx) => ({
                deviceId: d.deviceId,
                label: d.label || `Webcam ${idx + 1}`
              }));
            setDevices(videoInputs);
          }
        } catch {
          // Ignore device list errors if stream is already working
        }

        const videoEl = videoRef.current;
        if (videoEl) {
          videoEl.srcObject = stream;
          await videoEl.play().catch(() => {});
          if (!cancelled && videoEl.videoWidth > 0 && videoEl.videoHeight > 0) {
            setResolutionLabel(`${videoEl.videoWidth}x${videoEl.videoHeight}`);
          }
        }

        if (!cancelled) {
          setCameraStatus('ready');
        }
      } catch (err) {
        if (!cancelled) {
          setCameraStatus('error');
          setCameraError(getCameraErrorMessage(err));
        }
      }
    }

    void initCamera();

    return () => {
      cancelled = true;
      stopActiveStream();
    };
  }, [selectedDeviceId, retryToken, stopActiveStream]);

  // Video render & ArUco detection loop (strictly unmirrored!)
  useEffect(() => {
    if (cameraStatus !== 'ready') return;

    let rafId = 0;

    function tick(now: number) {
      const video = videoRef.current;
      const displayCanvas = displayCanvasRef.current;
      if (!video || !displayCanvas) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        const vw = video.videoWidth;
        const vh = video.videoHeight;

        if (displayCanvas.width !== vw || displayCanvas.height !== vh) {
          displayCanvas.width = vw;
          displayCanvas.height = vh;
          setResolutionLabel(`${vw}x${vh}`);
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

        const dispCtx = displayCanvas.getContext('2d');
        const procCtx = procCanvas.getContext('2d', { willReadFrequently: true });

        if (dispCtx && procCtx) {
          // Draw raw unmirrored video frame
          dispCtx.drawImage(video, 0, 0, vw, vh);

          const shouldDetect = isScanningRef.current && (!lockedRef.current || testModeRef.current);
          if (shouldDetect && now - lastDetectAtRef.current >= 95 && scannerRef.current) {
            lastDetectAtRef.current = now;
            procCtx.drawImage(video, 0, 0, vw, vh);
            const imgData = procCtx.getImageData(0, 0, vw, vh);
            const result = scannerRef.current.processFrame(imgData, confirmedAnswersRef.current, {
              contrastBoost: contrastBoostRef.current
            });

            overlaysRef.current = result.detections;
            if (!lockedRef.current && result.changed) {
              confirmedAnswersRef.current = result.nextConfirmed;
              onUpdateAnswersRef.current(result.nextConfirmed);
            }
          } else if (!shouldDetect) {
            overlaysRef.current = [];
          }

          // Render card bounding polygons and status labels
          const overlays = overlaysRef.current;
          const isTesting = testModeRef.current;

          for (const det of overlays) {
            const color = det.confirmed ? '#047857' : '#B45309';

            dispCtx.save();
            dispCtx.strokeStyle = color;
            dispCtx.lineWidth = Math.max(3, Math.round(vw / 320));
            dispCtx.beginPath();
            dispCtx.moveTo(det.corners[0].x, det.corners[0].y);
            dispCtx.lineTo(det.corners[1].x, det.corners[1].y);
            dispCtx.lineTo(det.corners[2].x, det.corners[2].y);
            dispCtx.lineTo(det.corners[3].x, det.corners[3].y);
            dispCtx.closePath();
            dispCtx.stroke();

            // Corner 0 indicator dot in test mode for visual orientation check
            if (isTesting) {
              for (const letter of LETTERS) {
                const pt = det.edgeMidpoints[letter];
                const isTop = letter === det.answer;
                const badgeSize = Math.max(20, Math.round(vw / 56));
                dispCtx.fillStyle = isTop ? '#047857' : '#0F172A';
                drawRoundedRect(
                  dispCtx,
                  pt.x - badgeSize / 2,
                  pt.y - badgeSize / 2,
                  badgeSize,
                  badgeSize,
                  5
                );
                dispCtx.fill();

                dispCtx.fillStyle = '#FFFFFF';
                dispCtx.font = `800 ${Math.round(badgeSize * 0.65)}px "Be Vietnam Pro", sans-serif`;
                dispCtx.textAlign = 'center';
                dispCtx.textBaseline = 'middle';
                dispCtx.fillText(letter, pt.x, pt.y + 1);
              }
            }

            const deskText = `Bàn ${String(det.deskId).padStart(2, '0')}`;
            const labelText = isTesting
              ? det.confirmed
                ? `${deskText}: ${det.answer}`
                : `${deskText}: ${det.answer} (${det.streak}/${det.confirmFrames})`
              : det.confirmed
                ? `${deskText} - Đã nhận`
                : `${deskText} (${det.streak}/${det.confirmFrames})`;

            const minX = Math.min(...det.corners.map((c) => c.x));
            const maxX = Math.max(...det.corners.map((c) => c.x));
            const minY = Math.min(...det.corners.map((c) => c.y));
            const centerX = (minX + maxX) / 2;

            const fontSize = Math.max(16, Math.round(vw / 54));
            dispCtx.font = `800 ${fontSize}px "Be Vietnam Pro", sans-serif`;
            const textMetrics = dispCtx.measureText(labelText);
            const padX = Math.round(fontSize * 0.65);
            const pillW = textMetrics.width + padX * 2;
            const pillH = Math.round(fontSize * 1.55);
            const pillX = Math.max(6, Math.min(vw - pillW - 6, centerX - pillW / 2));
            const pillY = Math.max(6, minY - pillH - 8);

            dispCtx.fillStyle = color;
            drawRoundedRect(dispCtx, pillX, pillY, pillW, pillH, 8);
            dispCtx.fill();

            dispCtx.fillStyle = '#FFFFFF';
            dispCtx.textAlign = 'center';
            dispCtx.textBaseline = 'middle';
            dispCtx.fillText(labelText, pillX + pillW / 2, pillY + pillH / 2 + 1);
            dispCtx.restore();
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    }

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [cameraStatus]);

  const stats = useMemo(() => {
    const counts: Record<QuizAnswerLetter, number> = { A: 0, B: 0, C: 0, D: 0 };
    let scannedCount = 0;
    let correctCount = 0;
    const correctLetter = LETTERS[question.ans];

    for (let desk = 1; desk <= totalDesks; desk++) {
      const ans = confirmedAnswers[desk];
      if (!ans) continue;
      scannedCount++;
      counts[ans]++;
      if (ans === correctLetter) correctCount++;
    }

    const maxCount = Math.max(1, counts.A, counts.B, counts.C, counts.D);
    const correctPct = scannedCount > 0 ? Math.round((correctCount / scannedCount) * 100) : 0;

    return {
      counts,
      scannedCount,
      correctCount,
      correctPct,
      maxCount,
      correctLetter
    };
  }, [confirmedAnswers, totalDesks, question.ans]);

  const deskList = useMemo(
    () => Array.from({ length: totalDesks }, (_, idx) => idx + 1),
    [totalDesks]
  );

  function handleDeviceChange(nextId: string) {
    setSelectedDeviceId(nextId);
    try {
      localStorage.setItem(STORAGE_DEVICE_KEY, nextId);
    } catch {
      // Ignore storage failure
    }
  }

  function handleClearQuestion() {
    scannerRef.current?.resetStreaks();
    overlaysRef.current = [];
    onClearCurrentQuestion();
  }

  function handleLockAndFinish() {
    setIsScanning(false);
    setShowLiveStats(true);
    onLockAndFinish();
  }

  function handleRescanQuestion() {
    scannerRef.current?.resetStreaks();
    overlaysRef.current = [];
    onUnlockCurrentQuestion();
    setIsScanning(true);
    setShowDeskDetails(false);
  }

  const chartVisible = locked || showLiveStats;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quét đáp án trắc nghiệm bằng webcam"
      className="fixed md:absolute inset-0 z-30 bg-[#F8FAFC] text-[#0F172A] flex flex-col overflow-y-auto md:overflow-hidden"
    >
      {/* Offscreen video element kept rendered (not display:none) so browsers decode frames smoothly */}
      <video ref={videoRef} playsInline muted className="absolute w-px h-px opacity-0 pointer-events-none" />

      {/* Top Header Bar */}
      <div className="px-6 md:px-10 py-3.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <span className="px-3.5 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-[#1D4ED8] text-base md:text-lg font-extrabold whitespace-nowrap">
            {groupLabel
              ? `${groupLabel} - Câu ${quizIdx + 1}/${totalQuestions}`
              : `Câu ${quizIdx + 1}/${totalQuestions}`}
          </span>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalQuestions }, (_, idx) => {
              const count = allQuestionCounts[idx] ?? 0;
              const active = idx === quizIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectQuestion(idx)}
                  className={`px-3.5 py-1.5 rounded-xl border text-sm md:text-base font-extrabold transition-colors ${
                    active
                      ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-700'
                  }`}
                >
                  Câu {idx + 1}
                  {count > 0 ? ` (${count})` : ''}
                </button>
              );
            })}
          </div>
          <span className="hidden md:inline-block h-7 w-px bg-slate-300" />
          <p className="text-lg md:text-[24px] font-extrabold text-[#0F172A] leading-tight">
            {question.q}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[#0F172A] text-base md:text-lg font-extrabold shrink-0"
        >
          Đóng (Esc)
        </button>
      </div>

      {questionContext && (
        <div className="px-6 md:px-10 py-2 bg-[#F1F5F9] border-b border-slate-200 text-sm md:text-[20px] font-bold text-slate-800 shrink-0">
          {questionContext}
        </div>
      )}

      {/* Main 62% / 38% Workspace */}
      <div className="flex-1 min-h-0 p-5 md:p-7 grid grid-cols-1 md:grid-cols-[62fr_38fr] gap-6">
        {/* Left Column (62%) */}
        <div className="flex flex-col gap-4 min-h-0">
          {/* Camera Controls Bar */}
          <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 shrink-0 shadow-xs">
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="flex items-center gap-2 text-sm md:text-base font-bold text-slate-700">
                <span>Camera:</span>
                <select
                  aria-label="Chọn camera rời"
                  value={selectedDeviceId}
                  onChange={(e) => handleDeviceChange(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 text-sm md:text-base font-semibold text-slate-900 max-w-[260px]"
                >
                  {devices.length === 0 ? (
                    <option value="">Camera mặc định</option>
                  ) : (
                    devices.map((dev) => (
                      <option key={dev.deviceId} value={dev.deviceId}>
                        {dev.label}
                      </option>
                    ))
                  )}
                </select>
              </label>

              <button
                type="button"
                disabled={locked && !testMode}
                onClick={() => setIsScanning((s) => !s)}
                className={`px-4 py-1.5 rounded-xl border text-sm md:text-base font-extrabold transition-colors ${
                  locked && !testMode
                    ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                    : isScanning
                      ? 'bg-[#B45309] hover:bg-amber-700 border-amber-600 text-white'
                      : 'bg-[#047857] hover:bg-emerald-700 border-emerald-600 text-white'
                }`}
              >
                {isScanning ? 'Tạm dừng' : 'Bắt đầu quét'}
              </button>

              <button
                type="button"
                onClick={handleClearQuestion}
                className="px-4 py-1.5 rounded-xl bg-white hover:bg-red-50 border border-slate-300 hover:border-red-300 text-slate-800 hover:text-[#B91C1C] text-sm md:text-base font-bold"
              >
                Xóa lượt quét câu này
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setContrastBoost((v) => !v)}
                className={`px-3.5 py-1.5 rounded-xl border text-sm md:text-base font-bold transition-colors ${
                  contrastBoost
                    ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-700'
                }`}
              >
                Tăng tương phản: {contrastBoost ? 'Bật' : 'Tắt'}
              </button>

              <button
                type="button"
                onClick={() => setTestMode((v) => !v)}
                className={`px-3.5 py-1.5 rounded-xl border text-sm md:text-base font-bold transition-colors ${
                  testMode
                    ? 'bg-[#B45309] border-[#B45309] text-white'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-700'
                }`}
              >
                Chế độ thử thẻ (hiện A/B/C/D): {testMode ? 'Bật' : 'Tắt'}
              </button>
            </div>
          </div>

          {/* Camera Feed Viewport */}
          <div className="flex-1 min-h-[280px] bg-slate-900 border-2 border-slate-300 rounded-2xl relative overflow-hidden flex items-center justify-center">
            {cameraStatus === 'error' ? (
              <div className="max-w-[640px] mx-auto p-8 bg-white rounded-2xl border border-slate-200 text-center space-y-5 m-4">
                <h3 className="text-2xl font-extrabold text-[#B91C1C]">
                  Không thể kết nối Webcam
                </h3>
                <p className="text-lg font-medium text-slate-700 leading-relaxed">
                  {cameraError}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setRetryToken((t) => t + 1)}
                    className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-blue-700 text-white text-base font-bold"
                  >
                    Thử kết nối lại
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-base font-bold"
                  >
                    Quay lại bấm chọn thủ công
                  </button>
                </div>
              </div>
            ) : (
              <>
                <canvas
                  ref={displayCanvasRef}
                  className="w-full h-full object-contain"
                />

                {cameraStatus === 'connecting' && (
                  <div className="absolute inset-0 bg-slate-900/80 flex items-center justify-center">
                    <span className="px-6 py-3 rounded-xl bg-white text-slate-900 text-xl font-extrabold">
                      Đang kết nối camera...
                    </span>
                  </div>
                )}

                {cameraStatus === 'ready' && (
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                    <span
                      className={`px-3.5 py-1.5 rounded-xl text-sm md:text-base font-extrabold shadow-sm ${
                        isScanning && (!locked || testMode)
                          ? 'bg-[#047857] text-white'
                          : 'bg-slate-800/90 text-slate-100'
                      }`}
                    >
                      {resolutionLabel ? `${resolutionLabel} | ` : ''}
                      {locked && !testMode
                        ? 'Đã chốt đáp án'
                        : isScanning
                          ? testMode
                            ? 'Đang quét (Chế độ thử thẻ)'
                            : 'Đang quét (Ẩn chữ đáp án)'
                          : 'Đang tạm dừng'}
                    </span>

                    <span className="px-3.5 py-1.5 rounded-xl bg-slate-900/80 text-white text-sm font-bold">
                      Không lật gương | Xác nhận {DECK_CONFIG.webcamQuizConfig.confirmFrames} khung hình
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right Column (38%) */}
        <div className="flex flex-col gap-4 min-h-0">
          {/* Big Desk Counter + Quick Total Desks Adjuster */}
          <div className="bg-white border border-slate-200 rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-xs">
            <div className="text-[32px] md:text-[42px] font-extrabold text-[#0F172A] leading-none tabular-nums">
              Đã quét: <span className="text-[#1D4ED8]">{stats.scannedCount}</span> / {totalDesks} bàn
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-600">Sĩ số bàn:</span>
              <button
                type="button"
                aria-label="Giảm số bàn"
                onClick={() => onChangeTotalDesks(Math.max(1, totalDesks - 1))}
                className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 font-extrabold text-lg text-slate-800"
              >
                -
              </button>
              <span className="w-8 text-center font-mono text-lg font-extrabold tabular-nums">
                {totalDesks}
              </span>
              <button
                type="button"
                aria-label="Tăng số bàn"
                onClick={() => onChangeTotalDesks(Math.min(maxDesks, totalDesks + 1))}
                className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 font-extrabold text-lg text-slate-800"
              >
                +
              </button>
            </div>
          </div>

          {/* Desk Status Grid */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-3 shrink-0 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-base font-extrabold text-slate-800">
                Bảng trạng thái từng bàn (01–{String(totalDesks).padStart(2, '0')})
              </span>
              {locked ? (
                <button
                  type="button"
                  onClick={() => setShowDeskDetails((v) => !v)}
                  className={`px-3 py-1 rounded-lg border text-xs md:text-sm font-bold ${
                    showDeskDetails
                      ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-700'
                  }`}
                >
                  {showDeskDetails ? 'Ẩn đúng/sai từng bàn' : 'Xem chi tiết đúng/sai'}
                </button>
              ) : (
                <span className="text-xs md:text-sm font-semibold text-slate-500">
                  Xanh lam = Đã nhận thẻ (giấu đáp án)
                </span>
              )}
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
              {deskList.map((deskId) => {
                const chosen = confirmedAnswers[deskId];
                const isScanned = chosen !== undefined;
                const isRight = isScanned && chosen === stats.correctLetter;

                let cellStyle = 'bg-[#F1F5F9] border-slate-300 text-slate-500';
                if (isScanned) {
                  if (locked && showDeskDetails) {
                    cellStyle = isRight
                      ? 'bg-[#047857] border-[#047857] text-white'
                      : 'bg-[#B91C1C] border-[#B91C1C] text-white';
                  } else {
                    cellStyle = 'bg-[#1D4ED8] border-[#1D4ED8] text-white';
                  }
                }

                return (
                  <div
                    key={deskId}
                    className={`h-11 rounded-xl border font-mono text-sm md:text-base font-extrabold flex items-center justify-center tabular-nums transition-colors ${cellStyle}`}
                  >
                    {locked && showDeskDetails && isScanned
                      ? `${String(deskId).padStart(2, '0')}:${chosen}`
                      : String(deskId).padStart(2, '0')}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4-Column Bar Chart Section */}
          <div className="flex-1 min-h-[210px] bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-base font-extrabold text-slate-800">
                Thống kê 4 phương án A / B / C / D
              </span>
              {!locked && (
                <button
                  type="button"
                  onClick={() => setShowLiveStats((v) => !v)}
                  className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-xs md:text-sm font-bold text-slate-800"
                >
                  {showLiveStats ? 'Ẩn thống kê khi quét' : 'Hiện thống kê khi quét'}
                </button>
              )}
            </div>

            {!chartVisible ? (
              <div className="flex-1 rounded-xl bg-slate-50 border border-dashed border-slate-300 flex flex-col items-center justify-center p-4 text-center">
                <p className="text-lg font-extrabold text-slate-700">
                  Đang ẩn biểu đồ đáp án để giữ công bằng khi cả lớp giơ thẻ.
                </p>
                <p className="text-sm font-medium text-slate-500 mt-1">
                  Bấm "Dừng quét & Chốt đáp án" bên dưới để hiển thị kết quả và tỉ lệ đúng.
                </p>
              </div>
            ) : (
              <>
                {locked && (
                  <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-base md:text-xl font-extrabold text-[#047857]">
                      Đáp án đúng: {stats.correctLetter}
                    </span>
                    <span className="text-base md:text-xl font-extrabold text-[#0F172A] tabular-nums">
                      {stats.correctCount} / {stats.scannedCount} bàn chọn đúng - {stats.correctPct}%
                    </span>
                  </div>
                )}

                <div className="flex-1 grid grid-cols-4 gap-4 items-end pt-3">
                  {LETTERS.map((letter) => {
                    const count = stats.counts[letter];
                    const heightPct = stats.scannedCount > 0 ? Math.max(8, Math.round((count / stats.maxCount) * 100)) : 6;
                    const isCorrectCol = locked && letter === stats.correctLetter;

                    return (
                      <div key={letter} className="h-full flex flex-col items-center justify-end gap-1.5">
                        <span className="text-sm md:text-base font-extrabold text-slate-900 tabular-nums">
                          {letter}: {count} bàn
                        </span>
                        <div className="w-full flex-1 min-h-[70px] bg-slate-100 rounded-xl p-1.5 flex items-end">
                          <div
                            className={`w-full rounded-lg transition-all duration-300 ${
                              isCorrectCol ? 'bg-[#047857]' : 'bg-[#1D4ED8]'
                            }`}
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span
                          className={`w-full py-1 rounded-lg text-center font-extrabold text-lg ${
                            isCorrectCol
                              ? 'bg-[#047857] text-white'
                              : 'bg-slate-200 text-slate-900'
                          }`}
                        >
                          {letter}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Primary Action Footer */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {!locked ? (
              <button
                type="button"
                onClick={handleLockAndFinish}
                className="w-full py-4 px-6 rounded-2xl bg-[#1D4ED8] hover:bg-blue-700 text-white text-xl md:text-2xl font-extrabold shadow-md transition-colors"
              >
                Dừng quét & Chốt đáp án
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleRescanQuestion}
                  className="flex-1 py-3.5 px-5 rounded-2xl bg-white hover:bg-slate-100 border-2 border-slate-300 text-[#0F172A] text-lg md:text-xl font-extrabold"
                >
                  Quét lại câu này
                </button>
                {quizIdx < totalQuestions - 1 ? (
                  <button
                    type="button"
                    onClick={() => onSelectQuestion(quizIdx + 1)}
                    className="flex-1 py-3.5 px-5 rounded-2xl bg-[#047857] hover:bg-emerald-700 text-white text-lg md:text-xl font-extrabold shadow-md"
                  >
                    Sang Câu {quizIdx + 2}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-3.5 px-5 rounded-2xl bg-[#1D4ED8] hover:bg-blue-700 text-white text-lg md:text-xl font-extrabold shadow-md"
                  >
                    Hoàn tất & Quay về slide
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
