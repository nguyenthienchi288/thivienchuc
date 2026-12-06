import { LayoutGroup, motion } from 'framer-motion';
import { getSpringTransition } from '../../config/deckConfig';

interface MarbleTrayVisualProps {
  step: number;
  onToggle: () => void;
}

export function MarbleTrayVisual({ step, onToggle }: MarbleTrayVisualProps) {
  const grouped = step >= 1;
  const showRatioBar = step >= 2;

  return (
    <LayoutGroup id="marbles-group">
      <div className="flex-1 flex flex-col justify-between gap-6 min-h-0">
        {/* Top Stage: 14 Marbles flying from 2 rows into 3 trays of 4 + 2 remainder */}
        <div
          onClick={onToggle}
          className="cursor-pointer bg-slate-50 border border-slate-300 rounded-3xl p-7 flex items-center justify-center flex-1 min-h-0"
        >
          {!grouped ? (
            <div className="flex flex-col items-center gap-6">
              <div className="grid grid-cols-7 gap-5">
                {Array.from({ length: 14 }, (_, i) => (
                  <motion.div
                    key={i}
                    layoutId={`marble-${i}`}
                    transition={getSpringTransition()}
                    className="w-16 h-16 rounded-full bg-blue-700 border-2 border-blue-900 shadow-sm"
                  />
                ))}
              </div>
              <div className="text-[28px] md:text-[50px] font-extrabold text-slate-900 leading-tight">
                14 viên bi rời nhau
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-wrap items-center justify-center gap-8">
              {[0, 1, 2].map((trayIdx) => (
                <div key={trayIdx} className="flex flex-col items-center gap-3">
                  <div className="grid grid-cols-2 gap-4 p-5 rounded-3xl bg-blue-50 border-4 border-blue-700">
                    {[0, 1, 2, 3].map((slot) => {
                      const id = trayIdx * 4 + slot;
                      return (
                        <motion.div
                          key={id}
                          layoutId={`marble-${id}`}
                          transition={getSpringTransition()}
                          className="w-16 h-16 rounded-full bg-blue-700 border-2 border-blue-900 shadow-sm"
                        />
                      );
                    })}
                  </div>
                  <span className="text-[26px] md:text-[50px] font-extrabold text-blue-700 leading-none">
                    Khay {trayIdx + 1}
                  </span>
                </div>
              ))}

              {/* Remainder Box (2 marbles) */}
              <div className="flex flex-col items-center gap-3">
                <div className="grid grid-cols-2 gap-4 p-5 rounded-3xl bg-amber-50 border-4 border-dashed border-amber-700 min-h-[188px] items-center">
                  {[12, 13].map((id) => (
                    <motion.div
                      key={id}
                      layoutId={`marble-${id}`}
                      transition={getSpringTransition()}
                      className="w-16 h-16 rounded-full bg-amber-700 border-2 border-amber-900 shadow-sm"
                    />
                  ))}
                </div>
                <span className="text-[26px] md:text-[50px] font-extrabold text-amber-800 leading-none">
                  Dư 2
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Continuous Proportional 3.5 Bar (Step 2) */}
        {showRatioBar && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-7 gap-2 h-8 px-1"
            aria-label="Thanh chia tỉ lệ 14 / 4 = 3.5"
          >
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="rounded-lg bg-blue-700" />
            ))}
            <div className="rounded-lg bg-blue-200 border-2 border-blue-700" />
          </motion.div>
        )}

        {/* Bottom Summary Metrics >= 50px */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div className="bg-blue-50 border-l-8 border-blue-700 rounded-r-xl py-3.5 px-5 font-mono text-[28px] md:text-[54px] font-extrabold text-slate-900">
            14 / 4 = 3.5
          </div>
          <div className="bg-blue-50 border-l-8 border-blue-700 rounded-r-xl py-3.5 px-5 font-mono text-[28px] md:text-[54px] font-extrabold text-slate-900">
            14 // 4 = 3
          </div>
          <div className="bg-amber-50 border-l-8 border-amber-700 rounded-r-xl py-3.5 px-5 font-mono text-[28px] md:text-[54px] font-extrabold text-amber-800">
            14 % 4 = 2
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
}
