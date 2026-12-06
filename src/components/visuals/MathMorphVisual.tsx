import { LayoutGroup, motion } from 'framer-motion';
import { getSpringTransition } from '../../config/deckConfig';

interface MathMorphVisualProps {
  step: number;
  onSelectStep: (step: number) => void;
  onNext: () => void;
}

const MORPH_STEPS = ['Đề bài', 'Đổi ( )', 'Thêm *', 'Viết Python', 'Tính kết quả'];

export function MathMorphVisual({ step, onSelectStep, onNext }: MathMorphVisualProps) {
  const roundBrackets = step >= 1;
  const showMul = step >= 2;
  const inlinePython = step >= 3;
  const showResult = step >= 4;

  return (
    <LayoutGroup id="math-morph">
      <div className="flex-1 flex flex-col justify-between items-center gap-6">
        <div
          onClick={onNext}
          className="cursor-pointer flex-1 flex flex-col justify-center items-center gap-8 w-full"
        >
          {/* Top values */}
          <div className="font-mono text-[28px] md:text-[50px] font-extrabold text-blue-700 bg-blue-50 px-8 py-3 rounded-2xl">
            a, b, c = 2, 3, 4
          </div>

          {/* Morphing Formula Stage */}
          <motion.div
            layout
            transition={getSpringTransition()}
            className="bg-slate-50 border-2 border-slate-300 rounded-3xl px-12 py-9 flex flex-col items-center gap-6"
          >
            {!inlinePython ? (
              <div className="inline-flex flex-col items-center text-[34px] md:text-[62px] font-bold text-slate-900 font-serif leading-tight">
                <motion.div layout className="border-b-4 border-slate-900 px-6 pb-4 flex items-center gap-2">
                  <motion.span
                    layout
                    className={roundBrackets ? 'text-blue-700 font-mono font-extrabold' : ''}
                  >
                    {roundBrackets ? '(' : '['}
                  </motion.span>
                  <motion.span layout>(a + b + c)</motion.span>
                  {showMul && (
                    <motion.span
                      initial={{ scale: 0.3, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={getSpringTransition()}
                      className="font-mono font-extrabold text-blue-700 px-2"
                    >
                      *
                    </motion.span>
                  )}
                  <motion.span layout>
                    (a<sup>2</sup> + b<sup>2</sup> − c)
                  </motion.span>
                  <motion.span
                    layout
                    className={roundBrackets ? 'text-blue-700 font-mono font-extrabold' : ''}
                  >
                    {roundBrackets ? ')' : ']'}
                  </motion.span>
                </motion.div>
                <motion.div layout className="pt-2">
                  2
                </motion.div>
              </div>
            ) : (
              <motion.div
                key="inline-py"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={getSpringTransition()}
                className="font-mono text-[28px] md:text-[52px] font-extrabold text-slate-900 text-center leading-snug"
              >
                kq = <span className="text-blue-700">(</span>(a + b + c){' '}
                <span className="text-blue-700">*</span> (a
                <span className="text-blue-700">**2</span> + b
                <span className="text-blue-700">**2</span> - c)
                <span className="text-blue-700">) / 2</span>
              </motion.div>
            )}
          </motion.div>

          {/* Step 4: Value Trace */}
          {showResult && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={getSpringTransition()}
              className="bg-blue-50 border-l-8 border-blue-700 rounded-r-2xl px-8 py-4 font-mono text-[28px] md:text-[54px] font-extrabold text-slate-900"
            >
              9 * 9 / 2 = 40.5 (float)
            </motion.div>
          )}
        </div>

        {/* Clickable 5-step bar for direct teacher navigation */}
        <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
          {MORPH_STEPS.map((label, idx) => {
            const active = step === idx;
            return (
              <button
                key={label}
                type="button"
                onClick={() => onSelectStep(idx)}
                className={`px-5 py-2 rounded-xl border-2 text-[20px] md:text-[30px] font-extrabold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white shadow-sm'
                    : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-[#1D4ED8]'
                }`}
              >
                {idx + 1}. {label}
              </button>
            );
          })}
        </div>
      </div>
    </LayoutGroup>
  );
}
