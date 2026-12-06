import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { DECK_CONFIG, getSpringTransition } from '../../config/deckConfig';

interface StringTrainVisualProps {
  step: number;
  setStep: (step: number) => void;
}

export function StringTrainVisual({ step, setStep }: StringTrainVisualProps) {
  const anim = DECK_CONFIG.enableVisualAnimations;
  const [multOverride, setMultOverride] = useState<number | null>(null);

  useEffect(() => {
    setMultOverride(null);
  }, [step]);

  const joined = step >= 1;
  const activeMult = multOverride !== null ? multOverride : step >= 3 ? 0 : 3;
  const showExpanded = multOverride !== null || step >= 2;
  const repeatedResult = 'A3'.repeat(activeMult);

  const band1Dimmed = (step >= 2 || multOverride !== null);
  const band2Dimmed = step <= 1 && multOverride === null;

  return (
    <div className="flex-1 min-h-0 flex flex-col justify-center gap-8">
      {/* Band 1: Concatenation (+) — ALWAYS keeps original expression visible */}
      <div
        onClick={() => setStep(joined ? 0 : 1)}
        className={`cursor-pointer flex flex-col gap-4 pb-7 border-b border-slate-200 transition-opacity duration-200 ${
          band1Dimmed ? 'opacity-65 hover:opacity-100' : 'opacity-100'
        }`}
      >
        <div className="flex items-center justify-between gap-4 [.mobile-stage_&]:flex-wrap">
          <div className="text-[48px] [.mobile-stage_&]:text-[24px] font-bold text-slate-900">
            1. Phép nối (<span className="font-mono font-extrabold text-[#1D4ED8]">+</span>)
          </div>

          <span className="font-mono text-[42px] [.mobile-stage_&]:text-[20px] font-extrabold text-slate-800 bg-slate-100 border border-slate-300 rounded-xl px-5 py-1.5 whitespace-nowrap">
            &quot;Tin &quot; + &quot;học 10&quot;
          </span>
        </div>

        <motion.div
          layout
          className="flex items-center flex-wrap gap-3 font-mono text-[50px] [.mobile-stage_&]:text-[24px] font-extrabold min-h-[90px]"
        >
          {!joined ? (
            <>
              <motion.span
                layout
                transition={getSpringTransition()}
                className="px-6 py-3 [.mobile-stage_&]:px-4 [.mobile-stage_&]:py-2 rounded-2xl border-4 border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]"
              >
                &quot;Tin &quot;
              </motion.span>
              <svg viewBox="0 0 64 36" className="w-14 h-9 [.mobile-stage_&]:w-10 [.mobile-stage_&]:h-7 shrink-0" aria-hidden="true">
                <line x1="4" y1="18" x2="60" y2="18" stroke="#1D4ED8" strokeWidth="5" />
                <circle cx="32" cy="18" r="11" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="4" />
                <text x="32" y="23" textAnchor="middle" fill="#1D4ED8" fontSize="16" fontWeight="800">+</text>
              </svg>
              <motion.span
                layout
                transition={getSpringTransition()}
                className="px-6 py-3 [.mobile-stage_&]:px-4 [.mobile-stage_&]:py-2 rounded-2xl border-4 border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]"
              >
                &quot;học 10&quot;
              </motion.span>
            </>
          ) : (
            <motion.div
              key="joined-car"
              layout
              initial={anim ? { scale: 0.94, opacity: 0.7 } : false}
              animate={{ scale: 1, opacity: 1 }}
              transition={getSpringTransition()}
              className="flex items-center flex-wrap gap-4"
            >
              <span className="inline-flex items-center rounded-2xl bg-[#1D4ED8] text-white border-4 border-blue-900 overflow-hidden shadow-sm">
                <span className="px-6 py-3 [.mobile-stage_&]:px-4 [.mobile-stage_&]:py-2 border-r-2 border-dashed border-blue-300/70">
                  Tin{' '}
                </span>
                <span className="px-6 py-3 [.mobile-stage_&]:px-4 [.mobile-stage_&]:py-2">học 10</span>
              </span>
              <span className="text-[#047857]">= &quot;Tin học 10&quot;</span>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Band 2: Repetition (*) with interactive multiplier buttons */}
      <div
        className={`flex flex-col gap-4 transition-opacity duration-200 ${
          band2Dimmed ? 'opacity-45 hover:opacity-100' : 'opacity-100'
        }`}
      >
        <div className="flex items-center justify-between gap-4 [.mobile-stage_&]:flex-wrap">
          <div className="text-[48px] [.mobile-stage_&]:text-[24px] font-bold text-slate-900">
            2. Phép lặp (<span className="font-mono font-extrabold text-[#1D4ED8]">*</span>)
          </div>

          <div className="flex items-center gap-3 [.mobile-stage_&]:flex-wrap">
            <span className="font-mono text-[40px] [.mobile-stage_&]:text-[20px] font-extrabold text-slate-800 bg-slate-100 border border-slate-300 rounded-xl px-4 py-1 whitespace-nowrap">
              &quot;A3&quot; * {activeMult}
            </span>

            {[3, 2, 1, 0].map((m) => {
              const active = showExpanded && activeMult === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMultOverride(m)}
                  className={`px-4 py-1.5 rounded-xl border-2 font-mono text-[34px] [.mobile-stage_&]:text-[18px] font-extrabold transition-colors whitespace-nowrap ${
                    active
                      ? m === 0
                        ? 'bg-[#B45309] border-[#B45309] text-white shadow-sm'
                        : 'bg-[#1D4ED8] border-[#1D4ED8] text-white shadow-sm'
                      : 'bg-white border-slate-300 text-slate-800 hover:border-[#1D4ED8]'
                  }`}
                >
                  × {m}
                </button>
              );
            })}
          </div>
        </div>

        <div
          onClick={() => {
            if (multOverride !== null) setMultOverride(null);
            else setStep(step < 3 ? step + 1 : 0);
          }}
          className="cursor-pointer flex items-center flex-wrap gap-3 font-mono text-[50px] [.mobile-stage_&]:text-[24px] font-extrabold min-h-[104px]"
        >
          {!showExpanded ? (
            <div className="flex items-center flex-wrap gap-4">
              <span className="px-6 py-3 [.mobile-stage_&]:px-4 [.mobile-stage_&]:py-2 rounded-2xl border-4 border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]">
                &quot;A3&quot;
              </span>
              <span className="text-slate-700">* 3</span>
            </div>
          ) : activeMult === 0 ? (
            <motion.div
              key="empty-str"
              initial={anim ? { opacity: 0, scale: 0.92 } : false}
              animate={{ opacity: 1, scale: 1 }}
              transition={getSpringTransition()}
              className="flex items-center flex-wrap gap-4"
            >
              <span className="px-7 py-3 [.mobile-stage_&]:px-5 [.mobile-stage_&]:py-2 rounded-2xl border-4 border-dashed border-[#B45309] bg-amber-50 text-[#B45309]">
                &quot;&quot;
              </span>
              <span className="text-[#B45309]">= &quot;&quot;</span>
              <span className="px-4 py-1.5 rounded-xl bg-amber-100 border border-amber-300 font-sans text-[36px] [.mobile-stage_&]:text-[18px] font-extrabold text-[#B45309]">
                Xâu rỗng
              </span>
            </motion.div>
          ) : (
            <motion.div
              key={`rep-${activeMult}`}
              initial={anim ? { opacity: 0, x: -12 } : false}
              animate={{ opacity: 1, x: 0 }}
              transition={getSpringTransition()}
              className="flex items-center flex-wrap gap-2.5"
            >
              {Array.from({ length: activeMult }, (_, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <motion.span
                    initial={anim ? { scale: 0.8, opacity: 0 } : false}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ ...getSpringTransition(), delay: idx * 0.06 }}
                    className="px-5 py-3 [.mobile-stage_&]:px-3.5 [.mobile-stage_&]:py-2 rounded-2xl border-4 border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]"
                  >
                    &quot;A3&quot;
                  </motion.span>
                  {idx < activeMult - 1 && (
                    <span className="text-slate-400 text-[38px] [.mobile-stage_&]:text-[20px]">+</span>
                  )}
                </div>
              ))}
              <span className="text-[#047857] ml-2">= &quot;{repeatedResult}&quot;</span>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
