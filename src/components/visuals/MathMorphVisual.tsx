import { motion } from 'framer-motion';
import { DECK_CONFIG, getSpringTransition } from '../../config/deckConfig';

interface MathMorphVisualProps {
  step: number;
  onSelectStep: (step: number) => void;
  onNext: () => void;
}

const MORPH_STEPS = ['Đề bài', 'Đổi dấu ×', 'Đổi số mũ', 'Viết Python', 'Tính kết quả'];

export function MathMorphVisual({ step, onSelectStep, onNext }: MathMorphVisualProps) {
  const anim = DECK_CONFIG.enableVisualAnimations;

  return (
    <div className="flex-1 min-h-0 flex flex-col justify-between items-center gap-6">
      <div
        onClick={onNext}
        className="cursor-pointer flex-1 min-h-0 flex flex-col justify-center items-center gap-7 w-full"
      >
        {/* Input Pill */}
        <div className="font-mono text-[48px] [.mobile-stage_&]:text-[24px] font-extrabold text-[#1D4ED8] bg-blue-50 border border-blue-200 px-8 py-2.5 rounded-2xl">
          a, b = 10, 3
        </div>

        {/* SGK trang 93 — Ví dụ 1 Morphing Formula Stage */}
        <div className="bg-slate-50 border-2 border-slate-300 rounded-3xl px-12 py-10 [.mobile-stage_&]:px-5 [.mobile-stage_&]:py-6 flex flex-col items-center justify-center gap-5 min-w-[78%] [.mobile-stage_&]:w-full">
          {step === 0 && (
            <motion.div
              key="morph-0"
              initial={anim ? { opacity: 0, y: 6 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={getSpringTransition()}
              className="font-serif text-[78px] [.mobile-stage_&]:text-[28px] font-bold text-slate-900 leading-tight text-center"
            >
              (a + b)<sup className="text-[48px] [.mobile-stage_&]:text-[18px]">2</sup> + (a − b) × 10
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="morph-1"
              initial={anim ? { opacity: 0, y: 6 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={getSpringTransition()}
              className="font-serif text-[76px] [.mobile-stage_&]:text-[26px] font-bold text-slate-900 leading-tight text-center"
            >
              (a + b)<sup className="text-[48px] [.mobile-stage_&]:text-[18px]">2</sup> + (a - b){' '}
              <span className="px-4 py-0.5 rounded-xl bg-blue-100 border-2 border-[#1D4ED8] font-mono text-[68px] [.mobile-stage_&]:text-[24px] font-extrabold text-[#1D4ED8]">
                *
              </span>{' '}
              10
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="morph-2"
              initial={anim ? { opacity: 0, y: 6 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={getSpringTransition()}
              className="font-mono text-[66px] [.mobile-stage_&]:text-[22px] font-extrabold text-slate-900 leading-tight text-center"
            >
              (a + b){' '}
              <span className="px-4 py-0.5 rounded-xl bg-blue-100 border-2 border-[#1D4ED8] text-[#1D4ED8]">
                ** 2
              </span>{' '}
              + (a - b) <span className="text-[#1D4ED8]">*</span> 10
            </motion.div>
          )}

          {step >= 3 && (
            <motion.div
              key="morph-3"
              initial={anim ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={getSpringTransition()}
              className="font-mono text-[52px] [.mobile-stage_&]:text-[20px] font-extrabold text-slate-900 text-left leading-[1.48] whitespace-nowrap overflow-x-auto"
            >
              <div>a, b = 10, 3</div>
              <div>
                kq = <span className="text-[#1D4ED8]">(a + b) ** 2</span> +{' '}
                <span className="text-[#1D4ED8]">(a - b) * 10</span>
              </div>
            </motion.div>
          )}
        </div>

        {/* Step 4 (step >= 4): Priority Trace & Result */}
        {step >= 4 && (
          <motion.div
            initial={anim ? { opacity: 0, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={getSpringTransition()}
            className="bg-emerald-50 border-l-8 border-[#047857] rounded-r-2xl px-8 py-4 font-mono text-[46px] [.mobile-stage_&]:text-[18px] font-extrabold text-slate-900 flex items-center flex-wrap gap-3"
          >
            <span>13 ** 2 + 7 * 10</span>
            <span className="text-slate-500">→</span>
            <span>169 + 70</span>
            <span className="text-slate-500">→</span>
            <span className="text-[#047857] text-[54px] [.mobile-stage_&]:text-[22px]">239</span>
            <span className="font-sans text-[34px] [.mobile-stage_&]:text-[16px] font-bold text-[#047857] ml-2">
              (số nguyên)
            </span>
          </motion.div>
        )}
      </div>

      {/* Clickable 5-step bar */}
      <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
        {MORPH_STEPS.map((label, idx) => {
          const active = step === idx;
          return (
            <button
              key={label}
              type="button"
              onClick={() => onSelectStep(idx)}
              className={`px-5 py-2 rounded-xl border-2 text-[30px] [.mobile-stage_&]:text-[16px] font-extrabold transition-colors whitespace-nowrap ${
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
  );
}
