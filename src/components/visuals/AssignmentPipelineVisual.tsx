import { motion } from 'framer-motion';
import { DECK_CONFIG, getSpringTransition, getTweenTransition, type ConveyorModeItem } from '../../config/deckConfig';

interface AssignmentPipelineVisualProps {
  variant: 'chain' | 'expr' | 'parallel' | 'update';
  mode: ConveyorModeItem;
  applied: boolean;
  updateStage?: 0 | 1 | 2;
  onAdvance: () => void;
}

export function AssignmentPipelineVisual({
  variant,
  mode,
  applied,
  updateStage = 0,
  onAdvance
}: AssignmentPipelineVisualProps) {
  const anim = DECK_CONFIG.enableVisualAnimations;

  if (variant === 'update') {
    const computing = updateStage === 1;
    const overwritten = updateStage >= 2;

    return (
      <div
        onClick={onAdvance}
        className="cursor-pointer flex flex-col gap-6 bg-slate-50 border border-slate-300 rounded-3xl px-10 py-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-[0.8fr_1.0fr_1.2fr] items-center gap-6">
          {/* Left: Box x */}
          <div className="flex justify-center">
            <div
              className={`min-w-[220px] border-4 rounded-2xl overflow-hidden bg-white text-center transition-colors duration-250 ${
                overwritten ? 'border-emerald-700' : 'border-blue-700'
              }`}
            >
              <div
                className={`text-white font-mono text-[28px] md:text-[50px] font-extrabold py-1.5 px-6 ${
                  overwritten ? 'bg-emerald-700' : 'bg-blue-700'
                }`}
              >
                x
              </div>
              <div className="py-5 px-6 flex items-center justify-center gap-5 font-mono text-[42px] md:text-[72px] font-extrabold leading-none">
                <span
                  className={
                    overwritten ? 'line-through text-red-700 opacity-35' : 'text-slate-900'
                  }
                >
                  5
                </span>
                {overwritten && (
                  <motion.span
                    initial={anim ? { scale: 0.6, opacity: 0 } : false}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={getSpringTransition()}
                    className="text-emerald-700"
                  >
                    6
                  </motion.span>
                )}
              </div>
            </div>
          </div>

          {/* Center: Dual SVG Arcs (top copy L to R, bottom overwrite R to L) */}
          <div className="flex flex-col items-center justify-center">
            <svg viewBox="0 0 360 170" className="w-full max-w-[360px] h-auto" aria-hidden="true">
              {/* Top Arc: Left to Right (Copy x) */}
              <path
                d="M 24 62 C 110 14, 240 14, 324 62"
                fill="none"
                stroke={computing ? '#B45309' : '#CBD5E1'}
                strokeWidth="6"
                className={anim && computing ? 'svg-flow' : ''}
              />
              <polygon
                points="318,50 340,66 314,72"
                fill={computing ? '#B45309' : '#CBD5E1'}
              />

              {/* Bottom Arc: Right to Left (Overwrite with 6) */}
              <path
                d="M 336 112 C 250 158, 120 158, 36 112"
                fill="none"
                stroke={overwritten ? '#047857' : '#CBD5E1'}
                strokeWidth="6"
                className={anim && overwritten ? 'svg-flow' : ''}
              />
              <polygon
                points="42,124 20,108 46,102"
                fill={overwritten ? '#047857' : '#CBD5E1'}
              />
            </svg>
          </div>

          {/* Right: Expression x + 1 */}
          <div className="text-center font-mono text-[38px] md:text-[72px] font-extrabold text-slate-900 whitespace-nowrap leading-none">
            {overwritten ? (
              <span className="text-emerald-700 md:text-[76px]">6</span>
            ) : computing ? (
              <motion.span
                initial={anim ? { opacity: 0, x: -30 } : false}
                animate={{ opacity: 1, x: 0 }}
                transition={getSpringTransition()}
                className="inline-block px-6 py-3 rounded-2xl bg-amber-100 text-amber-800 border-2 border-amber-400"
              >
                5 + 1 = 6
              </motion.span>
            ) : (
              'x + 1'
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onAdvance}
      className="cursor-pointer grid grid-cols-1 md:grid-cols-[1.15fr_0.65fr_1.2fr] items-center gap-6 bg-slate-50 border border-slate-300 rounded-3xl px-8 py-8"
    >
      {/* Left: Variable Slots */}
      <div className="flex flex-wrap gap-5 justify-center">
        {mode.vars.map((v) => {
          const val = applied ? v.after : v.before;
          const highlighted = applied && v.before !== v.after;
          return (
            <div
              key={v.name}
              className={`min-w-[168px] border-4 rounded-2xl overflow-hidden bg-white text-center transition-colors duration-250 ${
                highlighted ? 'border-emerald-700' : 'border-blue-700'
              }`}
            >
              <div
                className={`text-white font-mono text-[28px] md:text-[50px] font-extrabold py-1.5 px-5 ${
                  highlighted ? 'bg-emerald-700' : 'bg-blue-700'
                }`}
              >
                {v.name}
              </div>
              <motion.div
                key={`${v.name}-${val}`}
                initial={anim && highlighted ? { scale: 0.7, opacity: 0 } : false}
                animate={{ scale: 1, opacity: 1 }}
                transition={getSpringTransition()}
                className="font-mono text-[42px] md:text-[72px] font-extrabold py-5 px-5 text-slate-900 leading-none"
              >
                {val}
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Center: Vector SVG Rails (Right to Left) */}
      <div className="flex flex-col items-center justify-center">
        {variant === 'parallel' ? (
          <svg viewBox="0 0 300 150" className="w-full max-w-[300px] h-auto" aria-hidden="true">
            {[28, 75, 122].map((y, idx) => (
              <g key={y}>
                <motion.line
                  x1="280"
                  y1={y}
                  x2="28"
                  y2={y}
                  stroke={applied ? '#047857' : '#94A3B8'}
                  strokeWidth="6"
                  strokeLinecap="round"
                  className={anim && applied ? 'svg-flow' : ''}
                  initial={{ opacity: anim ? 0.25 : 1 }}
                  animate={{ opacity: 1 }}
                  transition={getTweenTransition(0.3 + idx * 0.08)}
                />
                <polygon
                  points={`34,${y - 11} 10,${y} 34,${y + 11}`}
                  fill={applied ? '#047857' : '#94A3B8'}
                />
              </g>
            ))}
          </svg>
        ) : variant === 'chain' ? (
          <svg viewBox="0 0 300 140" className="w-full max-w-[300px] h-auto" aria-hidden="true">
            <motion.path
              d="M 280 70 C 170 70, 140 30, 28 30"
              fill="none"
              stroke={applied ? '#047857' : '#94A3B8'}
              strokeWidth="6"
              strokeLinecap="round"
              className={anim && applied ? 'svg-flow' : ''}
              initial={{ opacity: anim ? 0.25 : 1 }}
              animate={{ opacity: 1 }}
              transition={getTweenTransition(0.35)}
            />
            <polygon points="34,19 10,30 34,41" fill={applied ? '#047857' : '#94A3B8'} />

            <motion.path
              d="M 280 70 C 170 70, 140 110, 28 110"
              fill="none"
              stroke={applied ? '#047857' : '#94A3B8'}
              strokeWidth="6"
              strokeLinecap="round"
              className={anim && applied ? 'svg-flow' : ''}
              initial={{ opacity: anim ? 0.25 : 1 }}
              animate={{ opacity: 1 }}
              transition={getTweenTransition(0.35)}
            />
            <polygon points="34,99 10,110 34,121" fill={applied ? '#047857' : '#94A3B8'} />
          </svg>
        ) : (
          <svg viewBox="0 0 300 90" className="w-full max-w-[300px] h-auto" aria-hidden="true">
            <motion.line
              x1="280"
              y1="45"
              x2="28"
              y2="45"
              stroke={applied ? '#047857' : '#94A3B8'}
              strokeWidth="6"
              strokeLinecap="round"
              className={anim && applied ? 'svg-flow' : ''}
              initial={{ opacity: anim ? 0.25 : 1 }}
              animate={{ opacity: 1 }}
              transition={getTweenTransition(0.35)}
            />
            <polygon points="34,34 10,45 34,56" fill={applied ? '#047857' : '#94A3B8'} />
          </svg>
        )}
      </div>

      {/* Right: RHS Expression Pill */}
      <div className="text-center font-mono text-[38px] md:text-[72px] font-extrabold text-slate-900 whitespace-nowrap leading-none">
        {mode.rhs}
      </div>
    </div>
  );
}
