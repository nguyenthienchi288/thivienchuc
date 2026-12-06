import { motion } from 'framer-motion';
import { DECK_CONFIG, type SlideProps } from '../config/deckConfig';
import { CircleCompareGraphic } from '../components/visuals/CircleCompareGraphic';

export function Slide04OpeningCircle({ step, setStep }: SlideProps) {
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
        Ý nghĩa của tên đại diện
      </h1>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-[0.88fr_1.12fr] gap-12 items-center">
        <div
          onClick={() => setStep(isChanged ? 0 : 1)}
          className="cursor-pointer flex items-center justify-center"
        >
          <CircleCompareGraphic radius={rVal} pi={cfg.pi} isChanged={isChanged} />
        </div>

        <div className="md:border-l md:border-slate-200 md:pl-12 flex flex-col justify-center gap-8">
          <p className="text-[30px] md:text-[54px] font-extrabold text-slate-900 leading-[1.28]">
            {cfg.question}
          </p>

          {step >= 2 && (
            <motion.ul
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="list-disc pl-10 space-y-4 text-[26px] md:text-[50px] font-semibold leading-[1.32] text-slate-700"
            >
              {cfg.benefits.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </motion.ul>
          )}

          {step >= 3 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="bg-blue-50 border-l-8 border-blue-700 rounded-r-xl px-7 py-5 text-[28px] md:text-[52px] font-extrabold leading-[1.28] text-slate-900"
            >
              {cfg.conclusion}
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
