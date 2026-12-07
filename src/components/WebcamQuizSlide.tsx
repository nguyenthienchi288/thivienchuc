import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  DECK_CONFIG,
  type QuizAnswerLetter,
  type QuizGroupConfig,
  type QuizScanResultsMap,
  type SlideProps
} from '../config/deckConfig';
import { QuizWebcamScanner } from './QuizWebcamScanner';

export interface WebcamQuizSlideProps extends SlideProps {
  group: QuizGroupConfig;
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

const LETTERS: QuizAnswerLetter[] = ['A', 'B', 'C', 'D'];

export function WebcamQuizSlide({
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
}: WebcamQuizSlideProps) {
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const quizIdx = Math.min(group.questions.length - 1, Math.floor(step / 2));
  const locked = step % 2 === 1;
  const item = group.questions[quizIdx];
  const resultKey = `${group.id}-${quizIdx}`;
  const currentAnswers = quizScanResults[resultKey] ?? {};

  const prevQuizIdxRef = useRef(quizIdx);
  useEffect(() => {
    setSelectedOpt(null);
    if (prevQuizIdxRef.current !== quizIdx) {
      prevQuizIdxRef.current = quizIdx;
      resetTimer();
    }
  }, [quizIdx, resetTimer]);

  const scanStats = useMemo(() => {
    const counts: [number, number, number, number] = [0, 0, 0, 0];
    let scannedCount = 0;
    let correctCount = 0;
    const correctLetter = LETTERS[item.ans];

    for (let desk = 1; desk <= totalDesks; desk++) {
      const ans = currentAnswers[desk];
      if (!ans) continue;
      scannedCount++;
      const idx = LETTERS.indexOf(ans);
      if (idx >= 0) counts[idx]++;
      if (ans === correctLetter) correctCount++;
    }

    const correctPct = scannedCount > 0 ? Math.round((correctCount / scannedCount) * 100) : 0;
    return { counts, scannedCount, correctCount, correctPct };
  }, [currentAnswers, totalDesks, item.ans]);

  const allQuestionCounts = useMemo(() => {
    const map: Record<number, number> = {};
    for (let i = 0; i < group.questions.length; i++) {
      map[i] = Object.keys(quizScanResults[`${group.id}-${i}`] ?? {}).length;
    }
    return map;
  }, [quizScanResults, group.id, group.questions.length]);

  const maxOptLen = useMemo(() => Math.max(...item.opts.map((o) => o.length)), [item.opts]);
  const optionTextClass = item.codeOptions
    ? maxOptLen > 30
      ? 'text-[18px] md:text-[32px]'
      : maxOptLen > 22
        ? 'text-[20px] md:text-[36px]'
        : 'text-[22px] md:text-[42px]'
    : 'text-[26px] md:text-[50px]';

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="flex-1 min-h-0 flex flex-col justify-between gap-4"
      >
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 shrink-0">
          <div className="flex flex-wrap items-center gap-4">
            <h1 className="text-[28px] md:text-[42px] font-extrabold leading-[1.12] text-slate-900">
              {group.title}
            </h1>

            <div className="flex items-center gap-1.5">
              {group.questions.map((_, idx) => {
                const isActive = idx === quizIdx;
                const hasData = (allQuestionCounts[idx] ?? 0) > 0;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setStep(idx * 2)}
                    className={`px-3.5 py-1.5 rounded-xl border text-[16px] md:text-[22px] font-extrabold flex items-center gap-2 transition-colors ${
                      isActive
                        ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-800'
                    }`}
                  >
                    <span>Câu {idx + 1}</span>
                    {hasData && (
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          isActive ? 'bg-emerald-300' : 'bg-[#047857]'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {DECK_CONFIG.webcamQuizConfig.enabled && (
              <button
                type="button"
                onClick={onOpenScanner}
                className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-blue-600 text-white text-[16px] md:text-[22px] font-extrabold shadow-xs transition-colors"
              >
                Quét Webcam (W)
              </button>
            )}

            <button
              type="button"
              onClick={onOpenScoreboard}
              className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-[#047857] text-[16px] md:text-[22px] font-extrabold transition-colors"
            >
              Bảng điểm bàn
            </button>

            <button
              type="button"
              onClick={onOpenPrintModal}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-[16px] md:text-[22px] font-extrabold transition-colors"
            >
              In thẻ bàn
            </button>
          </div>
        </div>

        {/* Optional Single-Line Problem Context Banner (Activity 4: Application) */}
        {group.contextBanner && (
          <div className="px-5 py-2.5 rounded-xl bg-[#F1F5F9] border border-slate-200 text-[16px] md:text-[28px] font-bold text-slate-800 leading-tight tracking-tight shrink-0">
            {group.contextBanner}
          </div>
        )}

        {/* Question Prompt & Countdown Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 shrink-0">
          <p className="flex-1 min-w-[260px] text-[24px] md:text-[42px] font-extrabold text-slate-900 leading-[1.24]">
            <span className="text-[#1D4ED8] mr-2.5">
              Câu {quizIdx + 1}/{group.questions.length}:
            </span>
            {item.q}
          </p>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`px-4 py-1.5 rounded-xl border-2 font-mono text-[24px] md:text-[38px] font-extrabold tabular-nums leading-none ${
                timerRemaining <= 5
                  ? 'bg-red-50 text-[#B91C1C] border-red-400'
                  : 'bg-amber-50 text-[#B45309] border-amber-400'
              }`}
            >
              {String(Math.floor(timerRemaining / 60)).padStart(2, '0')}:
              {String(timerRemaining % 60).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={toggleTimer}
              className="px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-[15px] md:text-[20px] font-extrabold"
            >
              {timerRunning ? 'Dừng' : 'Chạy'}
            </button>
            <button
              type="button"
              onClick={resetTimer}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-[15px] md:text-[20px] font-extrabold"
            >
              Đặt lại
            </button>
          </div>
        </div>

        {/* 2x2 Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 flex-1 min-h-0 items-stretch">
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
                className={`flex flex-col justify-center gap-3 px-7 py-4 rounded-2xl border-2 text-left transition-colors ${
                  isCorrect
                    ? 'bg-emerald-50 border-[#047857]'
                    : isWrong
                      ? 'bg-red-50 border-[#B91C1C] opacity-75'
                      : isSelected
                        ? 'bg-blue-50 border-[#1D4ED8]'
                        : 'bg-white border-slate-300 hover:border-[#1D4ED8] hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-5 min-w-0">
                  <span
                    className={`w-14 h-14 md:w-16 md:h-16 rounded-xl flex items-center justify-center font-extrabold text-[28px] md:text-[44px] leading-none shrink-0 ${
                      isCorrect
                        ? 'bg-[#047857] text-white'
                        : isSelected
                          ? 'bg-[#1D4ED8] text-white'
                          : isWrong
                            ? 'bg-[#B91C1C] text-white'
                            : 'bg-slate-100 text-slate-900 border border-slate-300'
                    }`}
                  >
                    {LETTERS[idx]}
                  </span>
                  <span
                    className={`font-mono font-bold text-slate-900 leading-tight break-words ${optionTextClass}`}
                  >
                    {opt}
                  </span>
                </div>

                {locked && scanStats.scannedCount > 0 && (
                  <div className="w-full pt-1 flex items-center gap-3">
                    <div className="flex-1 h-3.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isCorrect ? 'bg-[#047857]' : 'bg-[#1D4ED8]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[16px] md:text-[24px] font-extrabold text-slate-800 tabular-nums whitespace-nowrap">
                      {count} bàn - {pct}%
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Action / Explanation Bar */}
        <div className="min-h-[82px] flex flex-wrap items-center justify-between gap-4 shrink-0">
          {locked ? (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1 flex flex-wrap items-center justify-between gap-4 bg-emerald-50/75 border-l-8 border-[#047857] rounded-r-xl px-6 py-3"
            >
              <span className="flex-1 min-w-[260px] text-[20px] md:text-[31px] font-bold text-slate-900 leading-snug">
                {item.explain}
              </span>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {scanStats.scannedCount > 0 && (
                  <span className="px-4 py-1.5 rounded-xl bg-[#047857] text-white text-[18px] md:text-[24px] font-extrabold tabular-nums whitespace-nowrap">
                    Đúng: {scanStats.correctCount}/{scanStats.scannedCount} bàn ({scanStats.correctPct}%)
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => runShell(item.shell, true)}
                  className="px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-[16px] md:text-[22px] font-extrabold whitespace-nowrap"
                >
                  Kiểm chứng Python (Shift+P)
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setStep(quizIdx * 2 + 1)}
                className="px-7 py-3 rounded-xl bg-[#1D4ED8] hover:bg-blue-600 text-white text-[22px] md:text-[32px] font-extrabold shadow-xs"
              >
                Chốt đáp án
              </button>

              {scanStats.scannedCount > 0 && (
                <span className="px-4 py-2 rounded-xl bg-blue-50 border border-blue-300 text-[#1D4ED8] text-[18px] md:text-[25px] font-extrabold tabular-nums">
                  Đã quét webcam: {scanStats.scannedCount} / {totalDesks} bàn
                </span>
              )}
            </div>
          )}
        </div>
      </motion.div>

      {scannerOpen && (
        <QuizWebcamScanner
          groupLabel={group.shortLabel}
          questionContext={group.contextBanner}
          quizIdx={quizIdx}
          totalQuestions={group.questions.length}
          question={item}
          locked={locked}
          totalDesks={totalDesks}
          onChangeTotalDesks={onChangeTotalDesks}
          confirmedAnswers={currentAnswers}
          allQuestionCounts={allQuestionCounts}
          onUpdateAnswers={(next) => onUpdateQuizScanResults(resultKey, next)}
          onClearCurrentQuestion={() => onClearQuizScanResults(resultKey)}
          onLockAndFinish={() => setStep(quizIdx * 2 + 1)}
          onUnlockCurrentQuestion={() => setStep(quizIdx * 2)}
          onSelectQuestion={(nextIdx) => setStep(nextIdx * 2)}
          onClose={onCloseScanner}
        />
      )}
    </>
  );
}

interface DeskScoreboardModalProps {
  open: boolean;
  totalDesks: number;
  quizScanResults: QuizScanResultsMap;
  onClearAllResults: () => void;
  onClose: () => void;
}

interface QuestionSlot {
  key: string;
  label: string;
  groupId: 'practice' | 'application';
  correctLetter: QuizAnswerLetter;
}

export function DeskScoreboardModal({
  open,
  totalDesks,
  quizScanResults,
  onClearAllResults,
  onClose
}: DeskScoreboardModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) setConfirmReset(false);
  }, [open]);

  const slots = useMemo<QuestionSlot[]>(() => {
    const out: QuestionSlot[] = [];
    DECK_CONFIG.quizGroups.practice.questions.forEach((q, idx) => {
      out.push({
        key: `practice-${idx}`,
        label: `LT${idx + 1}`,
        groupId: 'practice',
        correctLetter: LETTERS[q.ans]
      });
    });
    DECK_CONFIG.quizGroups.application.questions.forEach((q, idx) => {
      out.push({
        key: `application-${idx}`,
        label: `VD${idx + 1}`,
        groupId: 'application',
        correctLetter: LETTERS[q.ans]
      });
    });
    return out;
  }, []);

  const summary = useMemo(() => {
    const practiceTotal = DECK_CONFIG.quizGroups.practice.questions.length;
    const applicationTotal = DECK_CONFIG.quizGroups.application.questions.length;
    const maxScore = practiceTotal + applicationTotal;

    const scannedQuestionsCount = slots.filter(
      (s) => Object.keys(quizScanResults[s.key] ?? {}).length > 0
    ).length;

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

      for (const slot of slots) {
        const chosen = quizScanResults[slot.key]?.[deskId] ?? null;
        const isCorrect = chosen !== null && chosen === slot.correctLetter;
        if (chosen !== null) {
          answeredCount++;
          if (isCorrect) {
            if (slot.groupId === 'practice') practiceCorrect++;
            else applicationCorrect++;
          }
        }
        cells.push({ label: slot.label, chosen, isCorrect });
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

    return {
      rows,
      scannedQuestionsCount,
      practiceTotal,
      applicationTotal,
      maxScore,
      topScore
    };
  }, [slots, quizScanResults, totalDesks]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bảng tổng hợp điểm các bàn"
      className="no-print fixed inset-0 z-50 bg-slate-900/75 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[1160px] max-h-[90vh] bg-white rounded-2xl border border-slate-300 shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-[#0F172A]">
              Bảng tổng hợp điểm các bàn (Hoạt động 3 & Hoạt động 4)
            </h2>
            <p className="text-sm font-medium text-slate-600 mt-0.5">
              Tự động cộng điểm từ toàn bộ {summary.maxScore} câu trắc nghiệm quét webcam (LT1–LT5 và VD1–VD3).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {summary.rows.length > 0 && !confirmReset && (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="px-4 py-2 rounded-xl bg-white hover:bg-red-50 border border-slate-300 hover:border-red-300 text-slate-800 hover:text-[#B91C1C] text-sm font-bold"
              >
                Xóa toàn bộ phiên quét
              </button>
            )}

            {confirmReset && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-300 rounded-xl px-3 py-1.5">
                <span className="text-xs font-extrabold text-[#B91C1C]">Xác nhận xóa hết?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAllResults();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1 rounded-lg bg-[#B91C1C] hover:bg-red-700 text-white text-xs font-extrabold"
                >
                  Xóa ngay
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold"
                >
                  Hủy
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[#0F172A] text-sm font-extrabold"
            >
              Đóng (Esc)
            </button>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="px-6 py-3.5 bg-white border-b border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-600">Số bàn đã tham gia</span>
            <span className="text-2xl font-extrabold text-[#1D4ED8] tabular-nums">
              {summary.rows.length} / {totalDesks}
            </span>
          </div>
          <div className="px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-600">Số câu đã quét</span>
            <span className="text-2xl font-extrabold text-[#0F172A] tabular-nums">
              {summary.scannedQuestionsCount} / {summary.maxScore}
            </span>
          </div>
          <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
            <span className="text-sm font-bold text-[#047857]">Điểm cao nhất</span>
            <span className="text-2xl font-extrabold text-[#047857] tabular-nums">
              {summary.topScore} / {summary.maxScore} câu đúng
            </span>
          </div>
        </div>

        {/* Ranked Table */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6 bg-[#F8FAFC]">
          {summary.rows.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center space-y-2">
              <p className="text-xl font-extrabold text-slate-800">
                Chưa có dữ liệu quét webcam từ các bàn.
              </p>
              <p className="text-base font-medium text-slate-500">
                Hãy mở "Quét Webcam (W)" ở Hoạt động 3 (Luyện tập) hoặc Hoạt động 4 (Vận dụng) để ghi nhận đáp án của từng bàn.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-600 font-extrabold">
                    <th className="py-3 px-4">Hạng</th>
                    <th className="py-3 px-4">Bàn</th>
                    <th className="py-3 px-4 text-center">Luyện tập ({summary.practiceTotal})</th>
                    <th className="py-3 px-4 text-center">Vận dụng ({summary.applicationTotal})</th>
                    <th className="py-3 px-4 text-center">Tổng đúng ({summary.maxScore})</th>
                    <th className="py-3 px-4">Chi tiết từng câu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {summary.rows.map((row, idx) => {
                    const isTop = summary.topScore > 0 && row.totalCorrect === summary.topScore;
                    return (
                      <tr
                        key={row.deskId}
                        className={isTop ? 'bg-emerald-50/50' : 'hover:bg-slate-50'}
                      >
                        <td className="py-3 px-4 font-mono font-extrabold text-slate-700 tabular-nums">
                          #{idx + 1}
                        </td>
                        <td className="py-3 px-4 font-extrabold text-base text-[#0F172A] whitespace-nowrap">
                          Bàn {String(row.deskId).padStart(2, '0')}
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-bold text-slate-800 tabular-nums">
                          {row.practiceCorrect}/{summary.practiceTotal}
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-bold text-slate-800 tabular-nums">
                          {row.applicationCorrect}/{summary.applicationTotal}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`inline-block px-3 py-1 rounded-lg font-mono font-extrabold text-base tabular-nums ${
                              isTop
                                ? 'bg-[#047857] text-white'
                                : 'bg-blue-50 text-[#1D4ED8] border border-blue-200'
                            }`}
                          >
                            {row.totalCorrect}/{summary.maxScore}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {row.cells.map((cell) => (
                              <span
                                key={cell.label}
                                className={`px-2 py-0.5 rounded-md font-mono text-xs font-extrabold border tabular-nums ${
                                  cell.chosen === null
                                    ? 'bg-slate-100 border-slate-200 text-slate-400'
                                    : cell.isCorrect
                                      ? 'bg-[#047857] border-[#047857] text-white'
                                      : 'bg-[#B91C1C] border-[#B91C1C] text-white'
                                }`}
                              >
                                {cell.label}:{cell.chosen ?? '-'}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
