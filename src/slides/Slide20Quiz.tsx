import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { DECK_CONFIG, type QuizAnswerLetter, type SlideProps } from '../config/deckConfig';
import { QuizWebcamScanner } from '../components/QuizWebcamScanner';

export interface Slide20QuizProps extends SlideProps {
  scannerOpen: boolean;
  onOpenScanner: () => void;
  onCloseScanner: () => void;
  onOpenPrintModal: () => void;
  totalDesks: number;
  onChangeTotalDesks: (nextTotal: number) => void;
  quizScanResults: Record<number, Record<number, QuizAnswerLetter>>;
  onUpdateQuizScanResults: (quizIdx: number, next: Record<number, QuizAnswerLetter>) => void;
  onClearQuizScanResults: (quizIdx: number) => void;
}

const LETTERS: QuizAnswerLetter[] = ['A', 'B', 'C', 'D'];

export function Slide20Quiz({
  step,
  setStep,
  timerRemaining,
  scannerOpen,
  onOpenScanner,
  onCloseScanner,
  onOpenPrintModal,
  totalDesks,
  onChangeTotalDesks,
  quizScanResults,
  onUpdateQuizScanResults,
  onClearQuizScanResults
}: Slide20QuizProps) {
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const quizIdx = Math.min(DECK_CONFIG.quizQuestions.length - 1, Math.floor(step / 2));
  const locked = step % 2 === 1;
  const item = DECK_CONFIG.quizQuestions[quizIdx];
  const currentAnswers = quizScanResults[quizIdx] ?? {};

  useEffect(() => {
    setSelectedOpt(null);
  }, [quizIdx]);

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
    for (let i = 0; i < DECK_CONFIG.quizQuestions.length; i++) {
      map[i] = Object.keys(quizScanResults[i] ?? {}).length;
    }
    return map;
  }, [quizScanResults]);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="flex-1 flex flex-col justify-between gap-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <h1 className="text-[34px] md:text-[58px] font-extrabold leading-[1.12] text-slate-900">
            Trắc nghiệm: Câu {quizIdx + 1} / {DECK_CONFIG.quizQuestions.length}
          </h1>

          <div className="flex flex-wrap items-center gap-3">
            {DECK_CONFIG.webcamQuizConfig.enabled && (
              <button
                type="button"
                onClick={onOpenScanner}
                className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-blue-600 text-white text-[18px] md:text-[26px] font-extrabold shadow-sm transition-colors"
              >
                Quét Webcam (W)
              </button>
            )}

            <button
              type="button"
              onClick={onOpenPrintModal}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-[18px] md:text-[26px] font-extrabold transition-colors"
            >
              In thẻ bàn
            </button>

            <span
              className={`px-6 py-2 rounded-xl border-2 font-mono text-[28px] md:text-[50px] font-extrabold tabular-nums leading-none ${
                timerRemaining <= 5
                  ? 'bg-red-50 text-red-700 border-red-400'
                  : 'bg-amber-50 text-amber-800 border-amber-400'
              }`}
            >
              {String(Math.floor(timerRemaining / 60)).padStart(2, '0')}:
              {String(timerRemaining % 60).padStart(2, '0')}
            </span>
          </div>
        </div>

        <p className="text-[28px] md:text-[52px] font-extrabold text-slate-900 leading-[1.28]">
          {item.q}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 items-stretch">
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
                className={`flex flex-col justify-center gap-3 px-8 py-5 rounded-2xl border-2 text-left transition-colors ${
                  isCorrect
                    ? 'bg-emerald-50 border-[#047857]'
                    : isWrong
                      ? 'bg-red-50 border-red-600 opacity-75'
                      : isSelected
                        ? 'bg-blue-50 border-blue-700'
                        : 'bg-white border-slate-300 hover:border-blue-600 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-6">
                  <span
                    className={`w-16 h-16 rounded-xl flex items-center justify-center font-extrabold text-[30px] md:text-[50px] leading-none shrink-0 ${
                      isCorrect
                        ? 'bg-[#047857] text-white'
                        : isSelected
                          ? 'bg-blue-700 text-white'
                          : isWrong
                            ? 'bg-red-600 text-white'
                            : 'bg-slate-100 text-slate-900 border border-slate-300'
                    }`}
                  >
                    {LETTERS[idx]}
                  </span>
                  <span className="font-mono text-[28px] md:text-[52px] font-bold text-slate-900 leading-tight">
                    {opt}
                  </span>
                </div>

                {locked && scanStats.scannedCount > 0 && (
                  <div className="w-full pt-1 flex items-center gap-3">
                    <div className="flex-1 h-4 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isCorrect ? 'bg-[#047857]' : 'bg-[#1D4ED8]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[18px] md:text-[26px] font-extrabold text-slate-800 tabular-nums whitespace-nowrap">
                      {count} bàn ({pct}%)
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="min-h-[82px] flex flex-wrap items-center justify-between gap-4">
          {locked ? (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1 flex flex-wrap items-center justify-between gap-4 bg-blue-50 border-l-8 border-blue-700 rounded-r-xl px-7 py-4"
            >
              <span className="text-[26px] md:text-[46px] font-bold text-slate-900 leading-tight">
                {item.explain}
              </span>
              {scanStats.scannedCount > 0 && (
                <span className="px-4 py-1.5 rounded-xl bg-[#047857] text-white text-[20px] md:text-[28px] font-extrabold tabular-nums whitespace-nowrap">
                  Đúng: {scanStats.correctCount}/{scanStats.scannedCount} bàn ({scanStats.correctPct}%)
                </span>
              )}
            </motion.div>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setStep(quizIdx * 2 + 1)}
                className="px-7 py-3 rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-[24px] md:text-[34px] font-bold"
              >
                Chốt đáp án
              </button>

              {scanStats.scannedCount > 0 && (
                <span className="px-4 py-2 rounded-xl bg-blue-50 border border-blue-300 text-[#1D4ED8] text-[20px] md:text-[26px] font-extrabold tabular-nums">
                  Đã quét webcam: {scanStats.scannedCount} / {totalDesks} bàn
                </span>
              )}
            </div>
          )}
        </div>
      </motion.div>

      {scannerOpen && (
        <QuizWebcamScanner
          quizIdx={quizIdx}
          totalQuestions={DECK_CONFIG.quizQuestions.length}
          question={item}
          locked={locked}
          totalDesks={totalDesks}
          onChangeTotalDesks={onChangeTotalDesks}
          confirmedAnswers={currentAnswers}
          allQuestionCounts={allQuestionCounts}
          onUpdateAnswers={(next) => onUpdateQuizScanResults(quizIdx, next)}
          onClearCurrentQuestion={() => onClearQuizScanResults(quizIdx)}
          onLockAndFinish={() => setStep(quizIdx * 2 + 1)}
          onUnlockCurrentQuestion={() => setStep(quizIdx * 2)}
          onSelectQuestion={(nextIdx) => setStep(nextIdx * 2)}
          onClose={onCloseScanner}
        />
      )}
    </>
  );
}
