import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DECK_CONFIG,
  getActiveSlides,
  type QuizAnswerLetter,
  type QuizScanResultsMap,
  type SlideKey
} from './config/deckConfig';
import { createSession, runCode, type PySession } from './engine/pyShellEngine';
import { SlideStage } from './components/SlideStage';
import { PresenterHud } from './components/PresenterHud';
import { PythonShellDrawer, type ShellLogEntry } from './components/PythonShellDrawer';
import { CardPrintModal } from './components/CardPrintModal';
import { DeskScoreboardModal } from './components/WebcamQuizSlide';
import { useMobilePortrait } from './mobile/useMobilePortrait';
import { MobileApp } from './mobile/MobileApp';
import { MOBILE_LABELS } from './mobile/mobileConfig';

import { Slide01Cover } from './slides/Slide01Cover';
import { Slide02Outline } from './slides/Slide02Outline';
import { Slide03OpeningCode } from './slides/Slide03OpeningCode';
import { Slide04OpeningCircle } from './slides/Slide04OpeningCircle';
import { SlideSectionDivider } from './slides/SlideSectionDivider';
import { SlideWorksheetGuide1 } from './slides/SlideWorksheetGuide1';
import { Slide06VarConcept } from './slides/Slide06VarConcept';
import { Slide07RamBox } from './slides/Slide07RamBox';
import { Slide08AssignBasic } from './slides/Slide08AssignBasic';
import { Slide09AssignMultiUpdate } from './slides/Slide09AssignMultiUpdate';
import { Slide10NamingRules } from './slides/Slide10NamingRules';
import { Slide11KeywordsChecker } from './slides/Slide11KeywordsChecker';
import { Slide12Exercise1Names } from './slides/Slide12Exercise1Names';
import { Slide13Exercise1Values } from './slides/Slide13Exercise1Values';
import { SlideWorksheetGuide2 } from './slides/SlideWorksheetGuide2';
import { Slide15Marbles } from './slides/Slide15Marbles';
import { Slide16Operators7 } from './slides/Slide16Operators7';
import { Slide17Priority } from './slides/Slide17Priority';
import { Slide18Strings } from './slides/Slide18Strings';
import { Slide19Exercise2Expr } from './slides/Slide19Exercise2Expr';
import { Slide20Quiz } from './slides/Slide20Quiz';
import { Slide22TimeConversion } from './slides/Slide22TimeConversion';
import { Slide23SummaryHomework } from './slides/Slide23SummaryHomework';

const ACTIVE_SLIDES = getActiveSlides();

export default function App() {
  const [currentSlide, setCurrentSlide] = useState(1);
  const [currentStep, setCurrentStep] = useState(0);
  const [hudPinned, setHudPinned] = useState(!DECK_CONFIG.autoHideHud && DECK_CONFIG.hudHoverTrigger);
  const [showNotebookFrame, setShowNotebookFrame] = useState(DECK_CONFIG.notebookFrameConfig.defaultVisible);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [timerRemaining, setTimerRemaining] = useState(ACTIVE_SLIDES[0].timer);
  const [timerRunning, setTimerRunning] = useState(false);
  const [customTimerLabel, setCustomTimerLabel] = useState<string | null>(null);

  const [shellOpen, setShellOpen] = useState(false);
  const [shellLogs, setShellLogs] = useState<ShellLogEntry[]>([]);
  const [, setEnvTick] = useState(0);

  const [scannerOpen, setScannerOpen] = useState(false);
  const [scoreboardOpen, setScoreboardOpen] = useState(false);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [totalDesks, setTotalDesks] = useState(DECK_CONFIG.webcamQuizConfig.defaultTotalDesks);
  const [quizScanResults, setQuizScanResults] = useState<QuizScanResultsMap>({});
  const mobileInfo = useMobilePortrait();
  const [forceDesktopView, setForceDesktopView] = useState(false);

  const shellSessionRef = useRef<PySession>(createSession());
  const nextLogIdRef = useRef(1);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const slideMeta = ACTIVE_SLIDES[currentSlide - 1];
  const activeQuizGroup =
    slideMeta.key === 'quiz'
      ? DECK_CONFIG.quizGroups.practice
      : slideMeta.key === 'time'
        ? DECK_CONFIG.quizGroups.application
        : null;
  const activeQuizQuestion = activeQuizGroup
    ? activeQuizGroup.questions[
        Math.min(activeQuizGroup.questions.length - 1, Math.floor(currentStep / 2))
      ]
    : null;
  const currentSlideSnippets = activeQuizQuestion ? activeQuizQuestion.shell : slideMeta.shellSnippets;

  const playChime = useCallback(
    (doubleTone: boolean) => {
      if (!soundEnabled) return;
      try {
        const AudioCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtor) return;
        if (!audioCtxRef.current) audioCtxRef.current = new AudioCtor();
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') void ctx.resume();

        const beep = (freq: number, offset: number, dur: number) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + offset);
          gain.gain.setValueAtTime(0.001, ctx.currentTime + offset);
          gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + offset + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + dur);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + offset);
          osc.stop(ctx.currentTime + offset + dur);
        };
        beep(660, 0, 0.22);
        if (doubleTone) beep(880, 0.22, 0.34);
      } catch {
        // Silent fallback
      }
    },
    [soundEnabled]
  );

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerRemaining((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playChime(true);
          return 0;
        }
        const nextVal = prev - 1;
        if (slideMeta.milestones) {
          for (const m of slideMeta.milestones) {
            if (nextVal === m.at) playChime(false);
          }
        }
        return nextVal;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, slideMeta, playChime]);

  const goToSlide = useCallback((target: number, startStep = 0) => {
    const clamped = Math.max(1, Math.min(ACTIVE_SLIDES.length, target));
    const meta = ACTIVE_SLIDES[clamped - 1];
    setTimerRunning(false);
    setScannerOpen(false);
    setScoreboardOpen(false);
    setCurrentSlide(clamped);
    setCurrentStep(Math.max(0, Math.min(meta.steps, startStep)));
    setTimerRemaining(meta.timer);
    setCustomTimerLabel(null);
  }, []);

  const goToSlideByKey = useCallback(
    (key: SlideKey) => {
      const idx = ACTIVE_SLIDES.findIndex((s) => s.key === key);
      if (idx >= 0) goToSlide(idx + 1, 0);
    },
    [goToSlide]
  );

  const nextStep = useCallback(() => {
    if (currentStep < slideMeta.steps) {
      setCurrentStep((s) => s + 1);
    } else if (currentSlide < ACTIVE_SLIDES.length) {
      goToSlide(currentSlide + 1, 0);
    }
  }, [currentStep, slideMeta.steps, currentSlide, goToSlide]);

  const prevStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep((s) => s - 1);
    } else if (currentSlide > 1) {
      const prevMeta = ACTIVE_SLIDES[currentSlide - 2];
      goToSlide(currentSlide - 1, prevMeta.steps);
    }
  }, [currentStep, currentSlide, goToSlide]);

  const startTimer = useCallback(
    (seconds?: number, label?: string) => {
      if (typeof seconds === 'number') {
        setTimerRemaining(seconds);
      } else if (timerRemaining <= 0) {
        setTimerRemaining(slideMeta.timer);
      }
      setCustomTimerLabel(label ?? null);
      setTimerRunning(true);
    },
    [timerRemaining, slideMeta.timer]
  );

  const toggleTimer = useCallback(() => {
    if (timerRunning) setTimerRunning(false);
    else startTimer();
  }, [timerRunning, startTimer]);

  const resetTimer = useCallback(() => {
    setTimerRunning(false);
    setTimerRemaining(slideMeta.timer);
    setCustomTimerLabel(null);
  }, [slideMeta.timer]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const submitShellCommand = useCallback((code: string) => {
    const res = runCode(shellSessionRef.current, code);
    const id = nextLogIdRef.current++;
    setShellLogs((prev) => [
      ...prev,
      { id, kind: 'cmd', cmd: code, outputs: res.outputs, error: res.error }
    ]);
    setEnvTick((t) => t + 1);
  }, []);

  const runShellLines = useCallback((lines: string[], resetFirst = false) => {
    setShellOpen(true);
    const newLogs: ShellLogEntry[] = [];
    if (resetFirst) {
      shellSessionRef.current = createSession();
      newLogs.push({ id: nextLogIdRef.current++, kind: 'sys', text: '--- Phiên kiểm chứng mới ---' });
    }
    for (const line of lines) {
      const res = runCode(shellSessionRef.current, line);
      newLogs.push({
        id: nextLogIdRef.current++,
        kind: 'cmd',
        cmd: line,
        outputs: res.outputs,
        error: res.error
      });
    }
    setShellLogs((prev) => [...prev, ...newLogs]);
    setEnvTick((t) => t + 1);
  }, []);

  const runCurrentSlideShell = useCallback(() => {
    if (currentSlideSnippets && currentSlideSnippets.length > 0) {
      runShellLines(currentSlideSnippets, true);
    }
  }, [currentSlideSnippets, runShellLines]);

  const resetShellEnv = useCallback(() => {
    shellSessionRef.current = createSession();
    setShellLogs((prev) => [
      ...prev,
      { id: nextLogIdRef.current++, kind: 'sys', text: 'Đã xóa toàn bộ biến trong RAM.' }
    ]);
    setEnvTick((t) => t + 1);
  }, []);

  const clearShellLogs = useCallback(() => {
    setShellLogs([]);
  }, []);

  const handleUpdateQuizScanResults = useCallback(
    (resultKey: string, next: Record<number, QuizAnswerLetter>) => {
      setQuizScanResults((prev) => ({ ...prev, [resultKey]: next }));
    },
    []
  );

  const handleClearQuizScanResults = useCallback((resultKey: string) => {
    setQuizScanResults((prev) => {
      const copy = { ...prev };
      delete copy[resultKey];
      return copy;
    });
  }, []);

  const handleClearAllQuizScanResults = useCallback(() => {
    setQuizScanResults({});
  }, []);

  useEffect(() => {
    function handleDocClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest?.('button');
      if (btn) btn.blur();
    }
    document.addEventListener('click', handleDocClick);
    return () => document.removeEventListener('click', handleDocClick);
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const active = document.activeElement as HTMLElement | null;
      const isTyping =
        active &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.tagName === 'SELECT' ||
          active.isContentEditable);

      if (e.key === 'Escape') {
        if (printModalOpen) setPrintModalOpen(false);
        else if (scoreboardOpen) setScoreboardOpen(false);
        else if (scannerOpen) setScannerOpen(false);
        else if (shellOpen) setShellOpen(false);
        else if (hudPinned) setHudPinned(false);
        return;
      }

      if (isTyping) return;

      if (
        (e.key === 'w' || e.key === 'W') &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        activeQuizGroup !== null &&
        DECK_CONFIG.webcamQuizConfig.enabled &&
        !printModalOpen &&
        !scoreboardOpen
      ) {
        e.preventDefault();
        setScannerOpen((v) => !v);
        return;
      }

      // Pause slide navigation shortcuts while webcam scanner, scoreboard, or print modal is open
      if (scannerOpen || printModalOpen || scoreboardOpen) {
        return;
      }

      if (e.key === 'ArrowRight' || e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        nextStep();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevStep();
      } else if (e.key === 'PageDown') {
        e.preventDefault();
        goToSlide(currentSlide + 1, 0);
      } else if (e.key === 'PageUp') {
        e.preventDefault();
        goToSlide(currentSlide - 1, 0);
      } else if ((e.key === 'p' || e.key === 'P') && e.shiftKey) {
        e.preventDefault();
        runCurrentSlideShell();
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        setShellOpen((o) => !o);
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        setHudPinned((p) => !p);
      } else if ((e.key === 'g' || e.key === 'G') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setShowNotebookFrame((v) => !v);
      } else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        toggleFullscreen();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [
    printModalOpen,
    scoreboardOpen,
    scannerOpen,
    shellOpen,
    hudPinned,
    activeQuizGroup,
    nextStep,
    prevStep,
    goToSlide,
    currentSlide,
    runCurrentSlideShell,
    toggleFullscreen
  ]);

  let milestoneLabel = customTimerLabel ?? slideMeta.label;
  if (!customTimerLabel && slideMeta.milestones) {
    for (const m of slideMeta.milestones) {
      if (timerRemaining <= m.at) milestoneLabel = m.text;
    }
  }

  const slideProps = {
    step: currentStep,
    setStep: setCurrentStep,
    runShell: runShellLines,
    startTimer,
    timerRemaining,
    timerRunning,
    toggleTimer,
    resetTimer,
    showNotebookFrame
  };

  function renderSlide() {
    switch (slideMeta.key) {
      case 'cover':          return <Slide01Cover />;
      case 'outline':        return <Slide02Outline onJumpSlide={goToSlideByKey} />;
      case 'opening-code':   return <Slide03OpeningCode {...slideProps} />;
      case 'opening-circle': return <Slide04OpeningCircle {...slideProps} />;
      case 'part1':          return <SlideSectionDivider sectionLabel="PHẦN 1" title="BIẾN VÀ LỆNH GÁN" />;
      case 'guide1':         return <SlideWorksheetGuide1 {...slideProps} />;
      case 'concept':        return <Slide06VarConcept {...slideProps} />;
      case 'ram':            return <Slide07RamBox {...slideProps} />;
      case 'assign1':        return <Slide08AssignBasic {...slideProps} />;
      case 'assign2':        return <Slide09AssignMultiUpdate {...slideProps} />;
      case 'rules':          return <Slide10NamingRules {...slideProps} />;
      case 'keywords':       return <Slide11KeywordsChecker {...slideProps} />;
      case 'ex1-names':      return <Slide12Exercise1Names {...slideProps} />;
      case 'ex1-values':     return <Slide13Exercise1Values {...slideProps} />;
      case 'part2':          return <SlideSectionDivider sectionLabel="PHẦN 2" title="PHÉP TOÁN CƠ BẢN" />;
      case 'guide2':         return <SlideWorksheetGuide2 {...slideProps} />;
      case 'marbles':        return <Slide15Marbles {...slideProps} />;
      case 'ops7':           return <Slide16Operators7 {...slideProps} />;
      case 'priority':       return <Slide17Priority {...slideProps} />;
      case 'strings':        return <Slide18Strings {...slideProps} />;
      case 'ex2-expr':       return <Slide19Exercise2Expr {...slideProps} />;
      case 'quiz':
        return (
          <Slide20Quiz
            {...slideProps}
            scannerOpen={scannerOpen}
            onOpenScanner={() => setScannerOpen(true)}
            onCloseScanner={() => setScannerOpen(false)}
            onOpenScoreboard={() => setScoreboardOpen(true)}
            onOpenPrintModal={() => setPrintModalOpen(true)}
            totalDesks={totalDesks}
            onChangeTotalDesks={setTotalDesks}
            quizScanResults={quizScanResults}
            onUpdateQuizScanResults={handleUpdateQuizScanResults}
            onClearQuizScanResults={handleClearQuizScanResults}
          />
        );
      case 'time':
        return (
          <Slide22TimeConversion
            {...slideProps}
            scannerOpen={scannerOpen}
            onOpenScanner={() => setScannerOpen(true)}
            onCloseScanner={() => setScannerOpen(false)}
            onOpenScoreboard={() => setScoreboardOpen(true)}
            onOpenPrintModal={() => setPrintModalOpen(true)}
            totalDesks={totalDesks}
            onChangeTotalDesks={setTotalDesks}
            quizScanResults={quizScanResults}
            onUpdateQuizScanResults={handleUpdateQuizScanResults}
            onClearQuizScanResults={handleClearQuizScanResults}
          />
        );
      case 'summary':        return <Slide23SummaryHomework />;
      default:               return <Slide01Cover />;
    }
  }

  const useMobileShell = mobileInfo.isMobilePortrait && !forceDesktopView;

  if (useMobileShell) {
    return (
      <>
        <div className="no-print">
          <MobileApp
            slides={ACTIVE_SLIDES}
            currentSlide={currentSlide}
            currentStep={currentStep}
            setStep={setCurrentStep}
            viewportHeight={mobileInfo.viewportHeight}
            timerRemaining={timerRemaining}
            timerRunning={timerRunning}
            milestoneLabel={milestoneLabel}
            soundEnabled={soundEnabled}
            showNotebookFrame={showNotebookFrame}
            shellOpen={shellOpen}
            env={shellSessionRef.current.env}
            shellLogs={shellLogs}
            hasSlideSnippet={Boolean(currentSlideSnippets && currentSlideSnippets.length > 0)}
            scannerOpen={scannerOpen}
            scoreboardOpen={scoreboardOpen}
            totalDesks={totalDesks}
            quizScanResults={quizScanResults}
            onPrevStep={prevStep}
            onNextStep={nextStep}
            onSelectSlide={(id) => goToSlide(id, 0)}
            onJumpSlideByKey={goToSlideByKey}
            onStartTimer={startTimer}
            onToggleTimer={toggleTimer}
            onResetTimer={resetTimer}
            onToggleSound={() => setSoundEnabled((s) => !s)}
            onToggleNotebookFrame={() => setShowNotebookFrame((v) => !v)}
            onOpenShell={() => setShellOpen(true)}
            onCloseShell={() => setShellOpen(false)}
            onSubmitShellCommand={submitShellCommand}
            onRunShellLines={runShellLines}
            onRunCurrentSlideShell={runCurrentSlideShell}
            onResetShellEnv={resetShellEnv}
            onClearShellLogs={clearShellLogs}
            onOpenScanner={() => setScannerOpen(true)}
            onCloseScanner={() => setScannerOpen(false)}
            onOpenScoreboard={() => setScoreboardOpen(true)}
            onCloseScoreboard={() => setScoreboardOpen(false)}
            onOpenPrintModal={() => setPrintModalOpen(true)}
            onChangeTotalDesks={setTotalDesks}
            onUpdateQuizScanResults={handleUpdateQuizScanResults}
            onClearQuizScanResults={handleClearQuizScanResults}
            onClearAllQuizScanResults={handleClearAllQuizScanResults}
            onSwitchToDesktop={() => setForceDesktopView(true)}
          />
        </div>

        <CardPrintModal
          open={printModalOpen}
          defaultTotalDesks={totalDesks}
          onClose={() => setPrintModalOpen(false)}
        />
      </>
    );
  }

  return (
    <>
      <div className="no-print">
        {mobileInfo.isMobilePortrait && forceDesktopView && (
          <button
            type="button"
            onClick={() => setForceDesktopView(false)}
            className="fixed top-2 left-2 z-50 px-3 py-1.5 rounded-lg bg-slate-900/90 text-white border border-slate-600 text-xs font-extrabold shadow-lg"
          >
            {MOBILE_LABELS.backToMobileBtn}
          </button>
        )}

        <SlideStage
          currentSlide={currentSlide}
          totalSlides={ACTIVE_SLIDES.length}
          currentStep={currentStep}
          totalSteps={slideMeta.steps}
          onToggleHud={() => setHudPinned((p) => !p)}
        >
          {renderSlide()}
        </SlideStage>

        <PresenterHud
          slides={ACTIVE_SLIDES}
          currentSlide={currentSlide}
          pinned={hudPinned}
          timerRemaining={timerRemaining}
          timerRunning={timerRunning}
          milestoneLabel={milestoneLabel}
          soundEnabled={soundEnabled}
          shellOpen={shellOpen}
          printModalOpen={printModalOpen}
          showNotebookFrame={showNotebookFrame}
          hasSlideSnippet={Boolean(currentSlideSnippets && currentSlideSnippets.length > 0)}
          onPrevStep={prevStep}
          onNextStep={nextStep}
          onSelectSlide={(id) => goToSlide(id, 0)}
          onToggleTimer={toggleTimer}
          onResetTimer={resetTimer}
          onToggleSound={() => setSoundEnabled((s) => !s)}
          onToggleNotebookFrame={() => setShowNotebookFrame((v) => !v)}
          onToggleShell={() => setShellOpen((o) => !o)}
          onOpenPrintModal={() => setPrintModalOpen(true)}
          onRunSlideSnippet={runCurrentSlideShell}
          onToggleFullscreen={toggleFullscreen}
          onTogglePin={() => setHudPinned((p) => !p)}
        />

        <PythonShellDrawer
          open={shellOpen}
          env={shellSessionRef.current.env}
          logs={shellLogs}
          onClose={() => setShellOpen(false)}
          onSubmitCommand={submitShellCommand}
          onRunLines={runShellLines}
          onResetEnv={resetShellEnv}
          onClearLogs={clearShellLogs}
        />

        <DeskScoreboardModal
          open={scoreboardOpen}
          totalDesks={totalDesks}
          quizScanResults={quizScanResults}
          onClearAllResults={handleClearAllQuizScanResults}
          onClose={() => setScoreboardOpen(false)}
        />
      </div>

      <CardPrintModal
        open={printModalOpen}
        defaultTotalDesks={totalDesks}
        onClose={() => setPrintModalOpen(false)}
      />
    </>
  );
}
