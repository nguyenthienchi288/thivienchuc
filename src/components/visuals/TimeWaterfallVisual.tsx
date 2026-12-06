import { motion } from 'framer-motion';
import { getSpringTransition } from '../../config/deckConfig';

interface TimeWaterfallVisualProps {
  step: number;
  onSelectStep: (step: number) => void;
}

const WATERFALL_ROWS = [
  { code: 'ss = 684500', quotient: '', remainder: '684500s' },
  { code: 'ngay = ss // 86400', quotient: '7 ngày', remainder: '79700s' },
  { code: 'gio = (ss % 86400) // 3600', quotient: '22 giờ', remainder: '500s' },
  { code: 'phut = ((ss % 86400) % 3600) // 60', quotient: '8 phút', remainder: '20s' },
  { code: 'giay = ((ss % 86400) % 3600) % 60', quotient: '20 giây', remainder: '' }
];

export function TimeWaterfallVisual({ step, onSelectStep }: TimeWaterfallVisualProps) {
  return (
    <div className="flex-1 flex flex-col justify-between gap-4 min-h-0">
      <div className="flex flex-col gap-3">
        {WATERFALL_ROWS.map((row, idx) => {
          const active = step >= idx + 1;
          const isCurrent = step === idx + 1;

          return (
            <motion.button
              type="button"
              key={row.code}
              onClick={() => onSelectStep(idx + 1)}
              animate={{ opacity: active ? 1 : 0.25 }}
              transition={getSpringTransition()}
              className={`w-full text-left cursor-pointer grid grid-cols-1 md:grid-cols-[1.35fr_0.65fr] items-center gap-5 px-6 py-2.5 rounded-xl border-l-8 ${
                isCurrent
                  ? 'bg-blue-50/70 border-blue-700'
                  : active
                    ? 'bg-slate-50 border-blue-700'
                    : 'bg-slate-50 border-slate-300 hover:border-blue-400'
              }`}
            >
              {/* Left: Python Assignment Line >= 50px */}
              <div className="font-mono text-[22px] md:text-[50px] font-bold text-slate-900 leading-tight whitespace-nowrap overflow-x-auto">
                {row.code}
              </div>

              {/* Right: Quotient + Remainder Split Waterfall */}
              <div className="flex items-center justify-end gap-3 font-mono text-[22px] md:text-[50px] font-extrabold leading-tight">
                {row.quotient && (
                  <span className="px-4 py-1 rounded-lg bg-blue-700 text-white whitespace-nowrap">
                    {row.quotient}
                  </span>
                )}
                {row.remainder && (
                  <span className="px-4 py-1 rounded-lg bg-amber-100 border-2 border-amber-500 text-amber-800 whitespace-nowrap flex items-center gap-2">
                    <span>{row.remainder}</span>
                    {idx < 3 && (
                      <svg viewBox="0 0 24 24" className="w-7 h-7 shrink-0" aria-hidden="true">
                        <path
                          d="M12 4 V18 M6 13 L12 19 L18 13"
                          fill="none"
                          stroke="#B45309"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Final Combined Output */}
      <motion.div
        onClick={() => onSelectStep(5)}
        animate={{ opacity: step >= 5 ? 1 : 0.25 }}
        transition={getSpringTransition()}
        className="cursor-pointer bg-blue-50 border-l-8 border-blue-700 rounded-r-xl px-8 py-3.5 font-mono text-[26px] md:text-[56px] font-extrabold text-slate-900 leading-tight"
      >
        7 ngày 22 giờ 8 phút 20 giây
      </motion.div>
    </div>
  );
}
