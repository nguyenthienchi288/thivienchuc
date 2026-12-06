import { motion } from 'framer-motion';
import { DECK_CONFIG, type SlideProps } from '../config/deckConfig';
import { CircleFlowConnector } from '../components/visuals/CircleFlowConnector';

export function Slide03OpeningCode({ step, setStep }: SlideProps) {
  const cfg = DECK_CONFIG.opening;
  const isChanged = step >= 1;
  const rVal = isChanged ? cfg.nextRadius : cfg.defaultRadius;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 flex flex-col justify-between gap-8"
    >
      <h1 className="text-[38px] md:text-[64px] font-extrabold leading-[1.12] text-slate-900 pb-5 border-b border-slate-200">
        So sánh hai cách tính hình tròn
      </h1>

      <CircleFlowConnector piText={cfg.piText} radius={rVal} isChanged={isChanged} />

      <div className="flex items-center">
        <button
          type="button"
          onClick={() => setStep(isChanged ? 0 : 1)}
          className="px-7 py-3 rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-[24px] md:text-[34px] font-bold transition-colors"
        >
          {isChanged ? 'Quay lại r = 5' : 'Đổi sang r = 12'}
        </button>
      </div>
    </motion.div>
  );
}
