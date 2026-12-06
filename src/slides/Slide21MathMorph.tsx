import { motion } from 'framer-motion';
import { type SlideProps } from '../config/deckConfig';
import { MathMorphVisual } from '../components/visuals/MathMorphVisual';

export function Slide21MathMorph({ step, setStep }: SlideProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 min-h-0 flex flex-col justify-between gap-6"
    >
      <h1 className="text-[62px] [.mobile-stage_&]:text-[32px] font-extrabold leading-[1.12] text-slate-900 pb-4 border-b border-slate-200">
        Biến hình Toán sang Python
      </h1>

      <MathMorphVisual
        step={step}
        onSelectStep={setStep}
        onNext={() => setStep(step < 4 ? step + 1 : 0)}
      />
    </motion.div>
  );
}
