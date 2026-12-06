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
      className="flex-1 flex flex-col justify-between gap-5"
    >
      <div className="flex flex-col gap-4">
        <h1 className="text-[36px] md:text-[60px] font-extrabold leading-[1.12] text-slate-900 pb-4 border-b border-slate-200">
          So sánh hai cách tính hình tròn
        </h1>

        <div className="bg-[#F1F5F9] border border-slate-200 rounded-2xl px-8 py-3.5 text-center text-[22px] md:text-[46px] font-bold text-slate-800 leading-[1.2]">
          <span className="text-blue-700 font-extrabold">Công thức:</span>{' '}
          Chu vi = 2 × π × r <span className="text-slate-400 mx-4">|</span> Diện tích = π × r × r
        </div>
      </div>

      <CircleFlowConnector piText={cfg.piText} radius={rVal} isChanged={isChanged} />

      <div className="flex items-center">
        <button
          type="button"
          onClick={() => setStep(isChanged ? 0 : 1)}
          className="px-7 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-[24px] md:text-[34px] font-bold transition-colors"
        >
          {isChanged ? 'Quay lại r = 5' : 'Đổi sang r = 12'}
        </button>
      </div>
    </motion.div>
  );
}
