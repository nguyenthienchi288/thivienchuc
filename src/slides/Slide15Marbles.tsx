import { motion } from 'framer-motion';
import { type SlideProps } from '../config/deckConfig';
import { MarbleTrayVisual } from '../components/visuals/MarbleTrayVisual';

export function Slide15Marbles({ step, setStep }: SlideProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 flex flex-col justify-between gap-8"
    >
      <h1 className="text-[38px] md:text-[64px] font-extrabold leading-[1.12] text-slate-900 pb-5 border-b border-slate-200">
        Chia khay bi: /, // và %
      </h1>

      <MarbleTrayVisual
        step={step}
        onToggle={() => setStep(step < 2 ? step + 1 : 0)}
      />
    </motion.div>
  );
}
