import { motion } from 'framer-motion';
import { DECK_CONFIG, type SlideProps } from '../config/deckConfig';
import { PowerCollapseVisual } from '../components/visuals/PowerCollapseVisual';

export function Slide17Priority({ step, setStep }: SlideProps) {
  const { tiers } = DECK_CONFIG.priorityDemo;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 min-h-0 flex flex-col justify-between gap-6"
    >
      <h1 className="text-[36px] md:text-[60px] font-extrabold leading-[1.12] text-slate-900 pb-4 border-b border-slate-200">
        Thứ tự ưu tiên phép toán
      </h1>

      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[0.44fr_0.56fr] gap-10 items-stretch">
        {/* Left (44%): 4-Tier Priority Pyramid + Vertical Direction Arrow */}
        <div className="flex items-stretch gap-4">
          {/* Far-left vertical arrow: Cao nhất to Thấp nhất */}
          <div className="hidden md:flex flex-col items-center justify-between py-4 w-[104px] shrink-0">
            <span className="text-[26px] font-extrabold text-[#1D4ED8] text-center leading-tight">
              Cao nhất
            </span>

            <svg viewBox="0 0 36 320" className="w-9 flex-1 my-3" aria-hidden="true">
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

            <span className="text-[26px] font-extrabold text-slate-500 text-center leading-tight">
              Thấp nhất
            </span>
          </div>

          {/* 4 Stacked Priority Tiers */}
          <div className="flex-1 flex flex-col justify-center gap-5">
            {tiers.map((tier) => (
              <div
                key={tier.num}
                className={`w-full rounded-2xl border-2 px-6 py-4 flex items-center justify-between gap-3 transition-colors ${
                  tier.highlight
                    ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white shadow-md'
                    : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              >
                <div className="flex items-baseline gap-3 leading-tight">
                  <span className="text-[26px] md:text-[44px] font-extrabold">
                    {tier.num}.
                  </span>
                  {tier.label && (
                    <span className="text-[26px] md:text-[42px] font-extrabold">
                      {tier.label}
                    </span>
                  )}
                  <span className="font-mono text-[28px] md:text-[46px] font-extrabold tracking-wide">
                    {tier.op}
                  </span>
                </div>

                {tier.dir && (
                  <span
                    className={`px-3.5 py-1 rounded-xl text-[20px] md:text-[30px] font-extrabold whitespace-nowrap shrink-0 leading-tight ${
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

        {/* Right (56%): Persistent Top-Down Calculation Tree */}
        <div className="md:border-l md:border-slate-200 md:pl-10 flex flex-col justify-center">
          <PowerCollapseVisual
            step={step}
            onAdvance={() => setStep(step < 3 ? step + 1 : 0)}
          />
        </div>
      </div>
    </motion.div>
  );
}
