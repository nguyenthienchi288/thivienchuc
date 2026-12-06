import { AnimatePresence, motion } from 'framer-motion';
import { DECK_CONFIG, getSpringTransition, type SlideProps } from '../config/deckConfig';
import { RamLockerVisual } from '../components/visuals/RamLockerVisual';

export function Slide07RamBox({ step, setStep }: SlideProps) {
  const idx = Math.min(DECK_CONFIG.ramDemos.length - 1, step);
  const demo = DECK_CONFIG.ramDemos[idx];
  const anim = DECK_CONFIG.enableVisualAnimations;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 flex flex-col justify-between gap-8"
    >
      <h1 className="text-[64px] [.mobile-stage_&]:text-[34px] font-extrabold leading-[1.12] text-slate-900 pb-5 border-b border-slate-200">
        Hộp vùng nhớ RAM &amp; Kiểu dữ liệu
      </h1>

      <div className="flex-1 grid grid-cols-[0.92fr_1.08fr] [.mobile-stage_&]:grid-cols-1 gap-12 [.mobile-stage_&]:gap-6 items-center">
        <RamLockerVisual
          valueCode={demo.code}
          typeKey={demo.typeKey}
          typeLabel={demo.typeLabel}
          onCycle={() => setStep((idx + 1) % DECK_CONFIG.ramDemos.length)}
        />

        <div className="border-l border-slate-200 pl-12 [.mobile-stage_&]:border-l-0 [.mobile-stage_&]:pl-0 flex items-center justify-center">
          <div
            onClick={() => setStep((idx + 1) % DECK_CONFIG.ramDemos.length)}
            className="cursor-pointer w-full bg-slate-50 border-2 border-slate-300 border-l-[10px] border-l-blue-700 rounded-3xl px-8 py-9 [.mobile-stage_&]:px-5 [.mobile-stage_&]:py-6 flex items-center justify-center overflow-hidden"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={demo.code}
                initial={anim ? { opacity: 0, y: 12 } : false}
                animate={{ opacity: 1, y: 0 }}
                exit={anim ? { opacity: 0, y: -12 } : undefined}
                transition={getSpringTransition()}
                className={`font-mono font-extrabold text-slate-900 tracking-[0.02em] whitespace-nowrap leading-none text-center ${
                  demo.code.length > 5
                    ? 'text-[86px] [.mobile-stage_&]:text-[34px]'
                    : 'text-[104px] [.mobile-stage_&]:text-[44px]'
                }`}
              >
                n = {demo.code}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
