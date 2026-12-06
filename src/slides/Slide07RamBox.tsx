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
      <h1 className="text-[38px] md:text-[64px] font-extrabold leading-[1.12] text-slate-900 pb-5 border-b border-slate-200">
        Hộp vùng nhớ RAM &amp; Kiểu dữ liệu
      </h1>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-[0.92fr_1.08fr] gap-12 items-center">
        <RamLockerVisual
          valueCode={demo.code}
          typeKey={demo.typeKey}
          typeLabel={demo.typeLabel}
          onCycle={() => setStep((idx + 1) % DECK_CONFIG.ramDemos.length)}
        />

        <div className="md:border-l md:border-slate-200 md:pl-12 flex items-center justify-center">
          <div
            onClick={() => setStep((idx + 1) % DECK_CONFIG.ramDemos.length)}
            className="cursor-pointer w-full bg-slate-50 border-2 border-slate-300 border-l-[10px] border-l-blue-700 rounded-3xl px-8 py-9 flex items-center justify-center overflow-hidden"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={demo.code}
                initial={anim ? { opacity: 0, y: 12 } : false}
                animate={{ opacity: 1, y: 0 }}
                exit={anim ? { opacity: 0, y: -12 } : undefined}
                transition={getSpringTransition()}
                className={`font-mono font-extrabold text-slate-900 tracking-[0.02em] whitespace-nowrap leading-none text-center ${
                  demo.code.length > 5 ? 'text-[38px] md:text-[88px]' : 'text-[44px] md:text-[106px]'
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
