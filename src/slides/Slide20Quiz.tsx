import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { DECK_CONFIG, type SlideProps } from '../config/deckConfig';

export function Slide20Quiz({ step, setStep, timerRemaining }: SlideProps) {
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const quizIdx = Math.min(DECK_CONFIG.quizQuestions.length - 1, Math.floor(step / 2));
  const locked = step % 2 === 1;
  const item = DECK_CONFIG.quizQuestions[quizIdx];
  const letters = ['A', 'B', 'C', 'D'] as const;

  useEffect(() => {
    setSelectedOpt(null);
  }, [quizIdx]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 flex flex-col justify-between gap-7"
    >
      <div className="flex items-end justify-between gap-6 pb-4 border-b border-slate-200">
        <h1 className="text-[36px] md:text-[62px] font-extrabold leading-[1.12] text-slate-900">
          Trắc nghiệm: Câu {quizIdx + 1} / {DECK_CONFIG.quizQuestions.length}
        </h1>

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

      <p className="text-[28px] md:text-[52px] font-extrabold text-slate-900 leading-[1.28]">
        {item.q}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 items-stretch">
        {item.opts.map((opt, idx) => {
          const isCorrect = locked && idx === item.ans;
          const isWrong = locked && idx === selectedOpt && idx !== item.ans;
          const isSelected = !locked && idx === selectedOpt;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                if (!locked) setSelectedOpt(idx);
              }}
              className={`flex items-center gap-6 px-8 py-5 rounded-2xl border-2 text-left transition-colors ${
                isCorrect
                  ? 'bg-blue-50 border-blue-700'
                  : isWrong
                    ? 'bg-red-50 border-red-600 opacity-75'
                    : isSelected
                      ? 'bg-blue-50 border-blue-700'
                      : 'bg-white border-slate-300 hover:border-blue-600 hover:bg-slate-50'
              }`}
            >
              <span
                className={`w-16 h-16 rounded-xl flex items-center justify-center font-extrabold text-[30px] md:text-[50px] leading-none shrink-0 ${
                  isCorrect || isSelected
                    ? 'bg-blue-700 text-white'
                    : isWrong
                      ? 'bg-red-600 text-white'
                      : 'bg-slate-100 text-slate-900 border border-slate-300'
                }`}
              >
                {letters[idx]}
              </span>
              <span className="font-mono text-[28px] md:text-[52px] font-bold text-slate-900 leading-tight">
                {opt}
              </span>
            </button>
          );
        })}
      </div>

      <div className="min-h-[82px] flex items-center justify-between gap-6">
        {locked ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 bg-blue-50 border-l-8 border-blue-700 rounded-r-xl px-7 py-4 text-[26px] md:text-[50px] font-bold text-slate-900 leading-tight"
          >
            {item.explain}
          </motion.div>
        ) : (
          <button
            type="button"
            onClick={() => setStep(quizIdx * 2 + 1)}
            className="px-7 py-3 rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-[24px] md:text-[34px] font-bold"
          >
            Chốt đáp án
          </button>
        )}
      </div>
    </motion.div>
  );
}
