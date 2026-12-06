import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { getSpringTransition } from '../../config/deckConfig';

interface PowerCollapseVisualProps {
  step: number;
}

export function PowerCollapseVisual({ step }: PowerCollapseVisualProps) {
  return (
    <LayoutGroup id="power-collapse">
      <div className="flex flex-col justify-center gap-7">
        <div className="text-[28px] md:text-[50px] font-extrabold text-blue-700">
          Lũy thừa ** : Phải sang Trái
        </div>

        <div className="bg-slate-50 border border-slate-300 border-l-8 border-l-blue-700 rounded-2xl p-8 flex flex-col gap-6">
          {/* Interactive Collapsing Expression */}
          <div className="font-mono text-[32px] md:text-[60px] font-extrabold flex items-center flex-wrap gap-3 min-h-[110px]">
            <AnimatePresence mode="popLayout">
              {step === 0 && (
                <motion.div
                  key="s0"
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={getSpringTransition()}
                  className="flex items-center gap-3"
                >
                  <span className="text-slate-400">4 **</span>
                  <span className="relative inline-flex flex-col items-center px-5 py-2 rounded-2xl bg-blue-50 border-2 border-blue-700 text-blue-700">
                    <span>2 ** 3</span>
                    <svg viewBox="0 0 180 28" className="w-40 h-6 mt-1" aria-hidden="true">
                      <path
                        d="M 10 4 Q 90 26 170 4"
                        fill="none"
                        stroke="#1D4ED8"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </motion.div>
              )}

              {step === 1 && (
                <motion.div
                  key="s1"
                  layout
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={getSpringTransition()}
                  className="flex items-center gap-3"
                >
                  <span className="text-slate-900">4 **</span>
                  <motion.span
                    layoutId="pow-val"
                    className="px-5 py-1.5 rounded-2xl bg-blue-700 text-white"
                  >
                    8
                  </motion.span>
                </motion.div>
              )}

              {step >= 2 && (
                <motion.div
                  key="s2"
                  layout
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={getSpringTransition()}
                  className="text-blue-700 md:text-[64px]"
                >
                  = 65536
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Step 3: Wrong-order comparison with red strikethrough */}
          {step >= 3 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 0.72, y: 0 }}
              transition={getSpringTransition()}
              className="pt-4 border-t border-slate-200 font-mono text-[26px] md:text-[50px] font-bold text-red-700 line-through decoration-4"
            >
              (4 ** 2) ** 3 = 4096
            </motion.div>
          )}
        </div>
      </div>
    </LayoutGroup>
  );
}
