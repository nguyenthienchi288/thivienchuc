import { AnimatePresence, motion } from 'framer-motion';
import { getSpringTransition } from '../../config/deckConfig';

interface StringTrainVisualProps {
  step: number;
}

export function StringTrainVisual({ step }: StringTrainVisualProps) {
  const joined = step >= 1;
  const repeated = step === 2;
  const emptyZero = step >= 3;

  return (
    <div className="flex-1 flex flex-col justify-center gap-12">
      {/* Band 1: Concatenation + with SVG Coupler */}
      <div className="flex flex-col gap-5 pb-10 border-b border-slate-200">
        <div className="text-[28px] md:text-[52px] font-bold text-slate-900">
          1. Phép nối (<span className="font-mono text-blue-700">+</span>)
        </div>

        <motion.div layout className="flex items-center flex-wrap gap-3 font-mono text-[28px] md:text-[52px] font-bold">
          {!joined ? (
            <>
              <motion.span
                layout
                transition={getSpringTransition()}
                className="px-6 py-3 rounded-2xl border-4 border-blue-700 bg-blue-50 text-blue-700"
              >
                &quot;Tin &quot;
              </motion.span>
              <svg viewBox="0 0 64 36" className="w-16 h-9" aria-hidden="true">
                <line x1="4" y1="18" x2="60" y2="18" stroke="#1D4ED8" strokeWidth="5" />
                <circle cx="32" cy="18" r="10" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="4" />
              </svg>
              <motion.span
                layout
                transition={getSpringTransition()}
                className="px-6 py-3 rounded-2xl border-4 border-blue-700 bg-blue-50 text-blue-700"
              >
                &quot;học 10&quot;
              </motion.span>
            </>
          ) : (
            <motion.span
              key="joined-car"
              layout
              initial={{ scale: 0.92, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={getSpringTransition()}
              className="px-8 py-3.5 rounded-2xl bg-blue-700 text-white border-4 border-blue-800"
            >
              &quot;Tin học 10&quot;
            </motion.span>
          )}
        </motion.div>
      </div>

      {/* Band 2: Repetition * & * 0 empty car */}
      <div className="flex flex-col gap-5">
        <div className="text-[28px] md:text-[52px] font-bold text-slate-900">
          2. Phép lặp (<span className="font-mono text-blue-700">*</span>)
        </div>

        <div className="flex items-center flex-wrap gap-4 font-mono text-[28px] md:text-[52px] font-bold min-h-[88px]">
          <AnimatePresence mode="wait">
            {!repeated && !emptyZero && (
              <motion.div
                key="base-rep"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={getSpringTransition()}
                className="px-6 py-3 rounded-2xl border-4 border-blue-700 bg-blue-50 text-slate-900"
              >
                &quot;A3&quot; * 3
              </motion.div>
            )}

            {repeated && (
              <motion.div
                key="cloned-rep"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={getSpringTransition()}
                className="flex items-center flex-wrap gap-3"
              >
                {[0, 1, 2].map((idx) => (
                  <motion.span
                    key={idx}
                    initial={{ scale: 0.75, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ ...getSpringTransition(), delay: idx * 0.08 }}
                    className="px-5 py-3 rounded-2xl border-4 border-blue-700 bg-blue-50 text-blue-700"
                  >
                    &quot;A3&quot;
                  </motion.span>
                ))}
                <span className="text-slate-800 ml-2">= &quot;A3A3A3&quot;</span>
              </motion.div>
            )}

            {emptyZero && (
              <motion.div
                key="zero-rep"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={getSpringTransition()}
                className="px-7 py-3 rounded-2xl border-4 border-dashed border-amber-700 bg-amber-50 text-amber-800"
              >
                &quot;A3&quot; * 0 = &quot;&quot; (xâu rỗng)
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
