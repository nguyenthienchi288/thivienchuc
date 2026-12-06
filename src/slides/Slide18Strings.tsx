import { motion } from 'framer-motion';
import { type SlideProps } from '../config/deckConfig';
import { StringTrainVisual } from '../components/visuals/StringTrainVisual';

export function Slide18Strings({ step, setStep }: SlideProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 min-h-0 flex flex-col justify-between gap-6"
    >
      <h1 className="text-[36px] md:text-[62px] font-extrabold leading-[1.12] text-slate-900 pb-4 border-b border-slate-200">
        Phép toán trên xâu (str)
      </h1>

      <StringTrainVisual step={step} setStep={setStep} />
    </motion.div>
  );
}
