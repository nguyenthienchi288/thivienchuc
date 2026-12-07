import { useEffect, useRef, useState, type TouchEvent } from 'react';
import type {
  ActiveSlideMeta,
  QuizAnswerLetter,
  QuizScanResultsMap,
  SlideKey
} from '../config/deckConfig';
import type { PyValue } from '../engine/pyShellEngine';
import type { ShellLogEntry } from '../components/PythonShellDrawer';
import { formatMobileTime, MOBILE_CONFIG, MOBILE_LABELS } from './mobileConfig';
import { MobileSlideRenderer } from './MobileSlideRenderer';
import { MobilePythonSheet } from './MobilePythonSheet';
import { MobileMenuSheet } from './MobileMenuSheet';
import { MobileScoreboardSheet } from './MobileQuizView';

interface MobileAppProps {
  slides: ActiveSlideMeta[];
  currentSlide: number;
  currentStep: number;
  setStep: (step: number) => void;
  viewportHeight: number;
  timerRemaining: number;
  timerRunning: boolean;
  milestoneLabel: string;
  soundEnabled: boolean;
  showNotebookFrame: boolean;
  shellOpen: boolean;
  env: Record<string, PyValue>;
  shellLogs: ShellLogEntry[];
  hasSlideSnippet: boolean;
  scannerOpen: boolean;
  scoreboardOpen: boolean;
  totalDesks: number;
  quizScanResults: QuizScanResultsMap;
  onPrevStep: () => void;
  onNextStep: () => void;
  onSelectSlide: (slideId: number) => void;
  onJumpSlideByKey: (slideKey: SlideKey) => void;
  onStartTimer: (seconds?: number, label?: string) => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onToggleSound: () => void;
  onToggleNotebookFrame: () => void;
  onOpenShell: () => void;
  onCloseShell: () => void;
  onSubmitShellCommand: (code: string) => void;
  onRunShellLines: (lines: string[], resetFirst?: boolean) => void;
  onRunCurrentSlideShell: () => void;
  onResetShellEnv: () => void;
  onClearShellLogs: () => void;
  onOpenScanner: () => void;
  onCloseScanner: () => void;
  onOpenScoreboard: () => void;
  onCloseScoreboard: () => void;
  onOpenPrintModal: () => void;
  onChangeTotalDesks: (nextTotal: number) => void;
  onUpdateQuizScanResults: (resultKey: string, next: Record<number, QuizAnswerLetter>) => void;
  onClearQuizScanResults: (resultKey: string) => void;
  onClearAllQuizScanResults: () => void;
  onSwitchToDesktop: () => void;
}

export function MobileApp({
  slides,
  currentSlide,
  currentStep,
  setStep,
  viewportHeight,
  timerRemaining,
  timerRunning,
  milestoneLabel,
  soundEnabled,
  showNotebookFrame,
  shellOpen,
  env,
  shellLogs,
  hasSlideSnippet,
  scannerOpen,
  scoreboardOpen,
  totalDesks,
  quizScanResults,
  onPrevStep,
  onNextStep,
  onSelectSlide,
  onJumpSlideByKey,
  onStartTimer,
  onToggleTimer,
  onResetTimer,
  onToggleSound,
  onToggleNotebookFrame,
  onOpenShell,
  onCloseShell,
  onSubmitShellCommand,
  onRunShellLines,
  onRunCurrentSlideShell,
  onResetShellEnv,
  onClearShellLogs,
  onOpenScanner,
  onCloseScanner,
  onOpenScoreboard,
  onCloseScoreboard,
  onOpenPrintModal,
  onChangeTotalDesks,
  onUpdateQuizScanResults,
  onClearQuizScanResults,
  onClearAllQuizScanResults,
  onSwitchToDesktop
}: MobileAppProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number; insideHorizontalScroll: boolean } | null>(null);

  const slideMeta = slides[currentSlide - 1];
  const progressPct = ((currentSlide / slides.length) * 100).toFixed(2);
  const versionTag = `v${__APP_VERSION__} · ${__APP_COMMIT__}`;
  const isAtStart = currentSlide === 1 && currentStep === 0;
  const isAtEnd = currentSlide === slides.length && currentStep >= slideMeta.steps;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [currentSlide]);

  function handleTouchStart(e: TouchEvent<HTMLDivElement>) {
    if (!MOBILE_CONFIG.enableSwipeNavigation || scannerOpen || shellOpen || menuOpen || scoreboardOpen) {
      touchStartRef.current = null;
      return;
    }
    const touch = e.touches[0];
    const target = e.target as HTMLElement | null;
    const hScrollEl = target?.closest?.('.overflow-x-auto') as HTMLElement | null;
    const insideHorizontalScroll = Boolean(hScrollEl && hScrollEl.scrollWidth > hScrollEl.clientWidth + 4);
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, insideHorizontalScroll };
  }

  function handleTouchEnd(e: TouchEvent<HTMLDivElement>) {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || start.insideHorizontalScroll) return;

    const touch = e.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (
      Math.abs(dx) >= MOBILE_CONFIG.swipeThresholdPx &&
      Math.abs(dy) <= MOBILE_CONFIG.swipeMaxVerticalPx
    ) {
      if (dx < 0 && !isAtEnd) onNextStep();
      else if (dx > 0 && !isAtStart) onPrevStep();
    }
  }

  const nextBtnLabel =
    currentStep < slideMeta.steps
      ? MOBILE_LABELS.nextStepBtn
      : currentSlide < slides.length
        ? MOBILE_LABELS.nextSlideBtn
        : MOBILE_LABELS.doneBtn;

  return (
    <div
      className="mobile-shell"
      style={{ height: viewportHeight > 0 ? `${viewportHeight}px` : '100dvh' }}
    >
      {/* Top Compact Header */}
      <header className="mobile-shell-header pb-2.5 bg-white border-b border-slate-200 relative shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono text-[12px] font-extrabold px-2 py-1 rounded-lg bg-blue-50 text-[#1D4ED8] border border-blue-200 shrink-0 tabular-nums">
              {String(currentSlide).padStart(2, '0')}/{String(slides.length).padStart(2, '0')}
            </span>
            <span className="text-[13px] font-extrabold text-[#0F172A] truncate">
              {slideMeta.title}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {MOBILE_CONFIG.showVersionTag && (
              <span className="font-mono text-[10px] font-semibold text-slate-400">
                {versionTag}
              </span>
            )}
            <button
              type="button"
              onClick={onToggleTimer}
              aria-label="Bật hoặc dừng đồng hồ"
              className={`px-2.5 py-1 rounded-lg border font-mono text-[13px] font-extrabold tabular-nums ${
                timerRunning
                  ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                  : timerRemaining === 0
                    ? 'bg-red-50 border-red-300 text-[#B91C1C]'
                    : 'bg-slate-100 border-slate-300 text-[#0F172A]'
              }`}
            >
              {formatMobileTime(timerRemaining)}
            </button>
          </div>
        </div>

        {/* Flush 3px Progress Bar */}
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-slate-200">
          <div
            className="h-full bg-[#1D4ED8] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Main Scrollable 9:16 Stage */}
      <main
        ref={scrollRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="mobile-shell-scroll py-4"
      >
        {slideMeta.steps > 0 && (
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[12px] font-bold text-slate-500">
              Nhịp {currentStep}/{slideMeta.steps}
            </span>
            <div className="flex items-center gap-1.5 flex-wrap justify-end">
              {Array.from({ length: slideMeta.steps + 1 }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Đến nhịp ${i}`}
                  onClick={() => setStep(i)}
                  className={`h-2.5 rounded-full transition-all ${
                    i === currentStep
                      ? 'w-5 bg-[#1D4ED8]'
                      : i < currentStep
                        ? 'w-2.5 bg-blue-400'
                        : 'w-2.5 bg-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        <MobileSlideRenderer
          slideKey={slideMeta.key}
          step={currentStep}
          setStep={setStep}
          runShell={onRunShellLines}
          startTimer={onStartTimer}
          timerRemaining={timerRemaining}
          timerRunning={timerRunning}
          toggleTimer={onToggleTimer}
          resetTimer={onResetTimer}
          showNotebookFrame={showNotebookFrame}
          onJumpSlide={onJumpSlideByKey}
          scannerOpen={scannerOpen}
          onOpenScanner={onOpenScanner}
          onCloseScanner={onCloseScanner}
          onOpenScoreboard={onOpenScoreboard}
          onOpenPrintModal={onOpenPrintModal}
          totalDesks={totalDesks}
          onChangeTotalDesks={onChangeTotalDesks}
          quizScanResults={quizScanResults}
          onUpdateQuizScanResults={onUpdateQuizScanResults}
          onClearQuizScanResults={onClearQuizScanResults}
        />
      </main>

      {/* Thumb-Friendly Bottom Action Bar */}
      <nav
        aria-label="Điều hướng di động"
        className="mobile-shell-thumbbar pt-2 bg-white border-t border-slate-200 grid grid-cols-4 gap-2 shrink-0"
      >
        <button
          type="button"
          disabled={isAtStart}
          onClick={onPrevStep}
          className={`min-h-[46px] rounded-xl border text-[14px] font-extrabold ${
            isAtStart
              ? 'bg-slate-100 border-slate-200 text-slate-400'
              : 'bg-white border-slate-300 text-[#0F172A] active:bg-slate-100'
          }`}
        >
          {MOBILE_LABELS.prevBtn}
        </button>

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="min-h-[46px] rounded-xl border border-slate-300 bg-slate-100 text-[#0F172A] text-[14px] font-extrabold active:bg-slate-200"
        >
          {MOBILE_LABELS.menuBtn}
        </button>

        {MOBILE_CONFIG.enablePythonSheet && (
          <button
            type="button"
            onClick={onOpenShell}
            className="min-h-[46px] rounded-xl border border-slate-700 bg-[#0F172A] text-white text-[14px] font-extrabold active:bg-slate-800"
          >
            {MOBILE_LABELS.pythonBtn}
          </button>
        )}

        <button
          type="button"
          disabled={isAtEnd}
          onClick={onNextStep}
          className={`min-h-[46px] rounded-xl text-[14px] font-extrabold ${
            isAtEnd
              ? 'bg-slate-100 text-slate-400 border border-slate-200'
              : 'bg-[#1D4ED8] text-white active:bg-blue-800'
          }`}
        >
          {nextBtnLabel}
        </button>
      </nav>

      {/* Bottom Sheets */}
      <MobileMenuSheet
        open={menuOpen}
        slides={slides}
        currentSlide={currentSlide}
        timerRemaining={timerRemaining}
        timerRunning={timerRunning}
        milestoneLabel={milestoneLabel}
        soundEnabled={soundEnabled}
        showNotebookFrame={showNotebookFrame}
        onClose={() => setMenuOpen(false)}
        onSelectSlide={onSelectSlide}
        onToggleTimer={onToggleTimer}
        onResetTimer={onResetTimer}
        onToggleSound={onToggleSound}
        onToggleNotebookFrame={onToggleNotebookFrame}
        onOpenScoreboard={onOpenScoreboard}
        onOpenPrintModal={onOpenPrintModal}
        onSwitchToDesktop={onSwitchToDesktop}
      />

      <MobilePythonSheet
        open={shellOpen}
        env={env}
        logs={shellLogs}
        hasSlideSnippet={hasSlideSnippet}
        onClose={onCloseShell}
        onSubmitCommand={onSubmitShellCommand}
        onRunLines={onRunShellLines}
        onRunCurrentSlideShell={onRunCurrentSlideShell}
        onResetEnv={onResetShellEnv}
        onClearLogs={onClearShellLogs}
      />

      <MobileScoreboardSheet
        open={scoreboardOpen}
        totalDesks={totalDesks}
        quizScanResults={quizScanResults}
        onClearAllResults={onClearAllQuizScanResults}
        onClose={onCloseScoreboard}
      />
    </div>
  );
}
