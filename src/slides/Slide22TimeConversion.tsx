import { motion } from 'framer-motion';
import { type SlideProps } from '../config/deckConfig';
import { TimeWaterfallVisual } from '../components/visuals/TimeWaterfallVisual';

export function Slide22TimeConversion({ step, setStep }: SlideProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 flex flex-col justify-between gap-5"
    >
      <h1 className="text-[38px] md:text-[64px] font-extrabold leading-[1.12] text-slate-900 pb-4 border-b border-slate-200">
        Vận dụng: Quy đổi 684500 giây
      </h1>

      <p className="text-[26px] md:text-[50px] font-semibold text-slate-600 leading-tight">
        1 ngày = 86400s  |  1 giờ = 3600s  |  1 phút = 60s
      </p>

      <TimeWaterfallVisual step={step} onSelectStep={setStep} />
    </motion.div>
  );
}
