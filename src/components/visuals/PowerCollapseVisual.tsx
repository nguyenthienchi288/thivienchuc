import { motion } from 'framer-motion';
import { DECK_CONFIG, getSpringTransition } from '../../config/deckConfig';

interface PowerCollapseVisualProps {
  step: number;
  onAdvance: () => void;
}

function DownArrowSvg({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 36 34" className="w-8 h-8" aria-hidden="true">
      <line x1="18" y1="2" x2="18" y2="22" stroke={color} strokeWidth="5" strokeLinecap="round" />
      <polygon points="8,19 18,32 28,19" fill={color} />
    </svg>
  );
}

export function PowerCollapseVisual({ step, onAdvance }: PowerCollapseVisualProps) {
  const anim = DECK_CONFIG.enableVisualAnimations;
  const cfg = DECK_CONFIG.priorityDemo;

  return (
    <div className="flex flex-col justify-center gap-4">
      <div className="text-[26px] md:text-[44px] font-extrabold text-[#1D4ED8] leading-tight">
        {cfg.exampleHeading}
      </div>

      {/* Persistent 3-Tier Top-Down Tree Card */}
      <div
        onClick={onAdvance}
        className="cursor-pointer bg-slate-50 border border-slate-300 border-l-8 border-l-[#1D4ED8] rounded-2xl px-8 py-6 flex flex-col gap-2.5"
      >
        {/* Row 1 (ALWAYS visible): Original expression 4 ** 2 ** 3 + under-brace on 2 ** 3 */}
        <div className="flex items-start gap-4 flex-wrap">
          <div className="flex items-start">
            <span className="md:w-[195px] font-mono text-[32px] md:text-[56px] font-extrabold text-slate-900 leading-none pt-1">
              4  **
            </span>

            <div className="flex flex-col items-center">
              <span className="px-4 py-1 rounded-xl bg-blue-50 border-2 border-[#1D4ED8] font-mono text-[32px] md:text-[56px] font-extrabold text-[#1D4ED8] leading-none whitespace-nowrap">
                2  **  3
              </span>
              <svg viewBox="0 0 210 24" className="w-48 h-6 mt-1" aria-hidden="true">
                <path
                  d="M 8 4 C 8 14, 24 14, 52 14 L 94 14 C 101 14, 105 20, 105 22 C 105 20, 109 14, 116 14 L 158 14 C 186 14, 202 14, 202 4"
                  fill="none"
                  stroke="#1D4ED8"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          <span className="text-[20px] md:text-[32px] font-extrabold text-[#1D4ED8] pt-2 leading-tight whitespace-nowrap">
            {cfg.step1Label}
          </span>
        </div>

        {/* Row 2 (Step >= 1): Vertical arrow + aligned 4 ** [8] */}
        {step >= 1 && (
          <motion.div
            initial={anim ? { opacity: 0, y: -8 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={getSpringTransition()}
            className="flex flex-col gap-2"
          >
            <div className="flex items-center">
              <span className="md:w-[195px] hidden md:inline-block" />
              <div className="w-48 flex justify-center">
                <DownArrowSvg color="#1D4ED8" />
              </div>
            </div>

            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center">
                <span className="md:w-[195px] font-mono text-[32px] md:text-[56px] font-extrabold text-slate-900 leading-none">
                  4  **
                </span>
                <span className="px-7 py-1 rounded-2xl bg-[#DBEAFE] border-2 border-[#1D4ED8] font-mono text-[32px] md:text-[56px] font-extrabold text-[#1D4ED8] leading-none">
                  8
                </span>
              </div>

              <span className="text-[20px] md:text-[32px] font-bold text-slate-600 leading-tight whitespace-nowrap">
                {cfg.step2Label}
              </span>
            </div>
          </motion.div>
        )}

        {/* Row 3 (Step >= 2): Vertical arrow + = 65536 [ĐÚNG] */}
        {step >= 2 && (
          <motion.div
            initial={anim ? { opacity: 0, y: -8 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={getSpringTransition()}
            className="flex flex-col gap-2 pt-1"
          >
            <div className="flex items-center pl-24">
              <DownArrowSvg color="#047857" />
            </div>

            <div className="flex items-center gap-5 flex-wrap">
              <span className="font-mono text-[36px] md:text-[58px] font-extrabold text-[#047857] leading-none">
                =  65536
              </span>
              <span className="px-5 py-1.5 rounded-xl bg-[#047857] text-white text-[22px] md:text-[34px] font-extrabold leading-none">
                ĐÚNG
              </span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Step 3: Clean Wrong-Order Comparison Box (NO strikethrough!) */}
      {step >= 3 && (
        <motion.div
          initial={anim ? { opacity: 0, y: 8 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={getSpringTransition()}
          className="bg-[#FEF2F2] border-2 border-red-200 border-l-[6px] border-l-[#B91C1C] rounded-r-2xl px-6 py-3.5 flex flex-col gap-1"
        >
          <span className="text-[20px] md:text-[32px] font-extrabold text-[#B91C1C] leading-tight">
            {cfg.wrongTag}
          </span>
          <span className="font-mono text-[22px] md:text-[40px] font-extrabold text-slate-900 whitespace-nowrap overflow-x-auto leading-tight">
            {cfg.wrongExpr}
          </span>
        </motion.div>
      )}
    </div>
  );
}
