import { motion } from 'framer-motion';
import { DECK_CONFIG, type SlideProps } from '../config/deckConfig';

export function Slide16Operators7({ step }: SlideProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 flex flex-col justify-between gap-8"
    >
      <h1 className="text-[40px] md:text-[68px] font-extrabold leading-[1.12] text-slate-900 pb-5 border-b border-slate-200">
        7 Phép toán số học
      </h1>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="flex flex-col gap-7">
          {DECK_CONFIG.operatorsLeft.map((item) => (
            <div key={item.op} className="flex items-center gap-8 border-b border-slate-200 pb-5">
              <span className="w-24 font-mono text-[32px] md:text-[54px] font-extrabold text-blue-700">
                {item.op}
              </span>
              <span className="font-mono text-[28px] md:text-[52px] font-semibold text-slate-900">
                {item.ex}
              </span>
            </div>
          ))}
        </div>

        <div className="md:border-l md:border-slate-200 md:pl-12 flex flex-col gap-7">
          {DECK_CONFIG.operatorsRight.map((item) => (
            <div key={item.op} className="flex items-center gap-8 border-b border-slate-200 pb-5">
              <span className="w-24 font-mono text-[32px] md:text-[54px] font-extrabold text-blue-700">
                {item.op}
              </span>
              <span className="font-mono text-[28px] md:text-[52px] font-semibold text-slate-900">
                {item.ex}
              </span>
            </div>
          ))}

          <div
            className={`bg-blue-50 border-l-8 border-blue-700 rounded-r-xl px-6 py-4 text-[26px] md:text-[50px] font-bold leading-snug text-slate-900 transition-opacity duration-200 ${
              step >= 1 ? 'opacity-100' : 'opacity-25'
            }`}
          >
            Có float → kết quả là float
          </div>
        </div>
      </div>
    </motion.div>
  );
}
