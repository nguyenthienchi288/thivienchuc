import { motion } from 'framer-motion';
import { DECK_CONFIG, type SlideProps } from '../config/deckConfig';
import { RamLockerVisual } from '../components/visuals/RamLockerVisual';

export function Slide07RamBox({ step, setStep }: SlideProps) {
  const idx = Math.min(DECK_CONFIG.ramDemos.length - 1, step);
  const demo = DECK_CONFIG.ramDemos[idx];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 flex flex-col justify-between gap-8"
    >
      <h1 className="text-[38px] md:text-[64px] font-extrabold leading-[1.12] text-slate-900 pb-5 border-b border-slate-200">
        Hộp vùng nhớ RAM: type() &amp; print()
      </h1>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-[0.9fr_1.1fr] gap-12 items-center">
        <RamLockerVisual
          valueCode={demo.code}
          typeName={demo.type}
          onCycle={() => setStep((idx + 1) % DECK_CONFIG.ramDemos.length)}
        />

        <div className="md:border-l md:border-slate-200 md:pl-12 flex flex-col justify-center gap-8">
          <div className="font-mono text-[28px] md:text-[54px] font-semibold leading-[1.5] bg-slate-50 border border-slate-300 border-l-4 border-l-blue-700 rounded-2xl p-8 whitespace-nowrap overflow-x-auto">
            <div>n = {demo.code}</div>
            <div>type(n)</div>
            <div>print(n)</div>
          </div>

          <div className="bg-blue-50 border-l-8 border-blue-700 rounded-r-xl px-7 py-5 font-mono text-[28px] md:text-[50px] font-bold text-slate-900">
            Kết quả in: {demo.out}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
