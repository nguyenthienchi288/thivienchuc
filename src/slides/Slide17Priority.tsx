import { motion } from 'framer-motion';
import { DECK_CONFIG, type SlideProps } from '../config/deckConfig';
import { PowerCollapseVisual } from '../components/visuals/PowerCollapseVisual';
import { NotebookFrame } from '../components/NotebookFrame';

export function Slide17Priority({ step, setStep, showNotebookFrame }: SlideProps) {
  const { tiers } = DECK_CONFIG.priorityDemo;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 min-h-0 flex flex-col justify-between gap-5"
    >
      <h1 className="text-[60px] [.mobile-stage_&]:text-[32px] font-extrabold leading-[1.12] text-slate-900 pb-4 border-b border-slate-200">
        Thứ tự ưu tiên phép toán
      </h1>

      <div className="flex-1 min-h-0 grid grid-cols-[0.47fr_0.53fr] [.mobile-stage_&]:grid-cols-1 gap-8 items-stretch">
        {/* Left (47%): Wrapped inside GHI BÀI NotebookFrame */}
        <NotebookFrame
          variant="block"
          visible={showNotebookFrame}
          className="flex items-stretch h-full !px-5 !pt-8 !pb-5"
        >
          <div className="flex items-stretch gap-3.5 w-full">
            {/* Far-left vertical arrow: Cao nhất to Thấp nhất */}
            <div className="flex flex-col items-center justify-between py-3 w-[96px] shrink-0 [.mobile-stage_&]:hidden">
              <span className="text-[24px] font-extrabold text-[#1D4ED8] text-center leading-tight">
                Cao nhất
              </span>

              <svg viewBox="0 0 36 320" className="w-8 flex-1 my-2" aria-hidden="true">
                <defs>
                  <linearGradient id="prio-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1D4ED8" />
                    <stop offset="100%" stopColor="#64748B" />
                  </linearGradient>
                </defs>
                <line
                  x1="18"
                  y1="6"
                  x2="18"
                  y2="296"
                  stroke="url(#prio-grad)"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <polygon points="8,292 18,314 28,292" fill="#64748B" />
              </svg>

              <span className="text-[24px] font-extrabold text-slate-500 text-center leading-tight">
                Thấp nhất
              </span>
            </div>

            {/* 4 Stacked Priority Tiers */}
            <div className="flex-1 flex flex-col justify-center gap-4">
              {tiers.map((tier) => (
                <div
                  key={tier.num}
                  className={`w-full rounded-2xl border-2 px-5 py-3.5 flex items-center justify-between gap-2.5 transition-colors ${
                    tier.highlight
                      ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white shadow-md'
                      : 'bg-white border-slate-300 text-slate-900'
                  }`}
                >
                  <div className="flex items-baseline gap-2.5 leading-tight">
                    <span className="text-[42px] [.mobile-stage_&]:text-[22px] font-extrabold">
                      {tier.num}.
                    </span>
                    {tier.label && (
                      <span className="text-[40px] [.mobile-stage_&]:text-[20px] font-extrabold">
                        {tier.label}
                      </span>
                    )}
                    <span className="font-mono text-[44px] [.mobile-stage_&]:text-[22px] font-extrabold tracking-wide">
                      {tier.op}
                    </span>
                  </div>

                  {tier.dir && (
                    <span
                      className={`px-3 py-1 rounded-xl text-[28px] [.mobile-stage_&]:text-[16px] font-extrabold whitespace-nowrap shrink-0 leading-tight ${
                        tier.highlight
                          ? 'bg-white text-[#1D4ED8]'
                          : 'bg-slate-200/80 text-slate-700'
                      }`}
                    >
                      {tier.dir}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </NotebookFrame>

        {/* Right (53%): Example Tree OUTSIDE GHI BÀI frame */}
        <div className="border-l border-slate-200 pl-8 [.mobile-stage_&]:border-l-0 [.mobile-stage_&]:pl-0 flex flex-col justify-center">
          <PowerCollapseVisual
            step={step}
            onAdvance={() => setStep(step < 3 ? step + 1 : 0)}
          />
        </div>
      </div>
    </motion.div>
  );
}
