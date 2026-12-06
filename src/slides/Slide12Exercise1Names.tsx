import { motion } from 'framer-motion';
import { DECK_CONFIG, type SlideProps } from '../config/deckConfig';
import { IdentifierScannerVisual } from '../components/visuals/IdentifierScannerVisual';

export function Slide12Exercise1Names({ step }: SlideProps) {
  const showValid = step >= 1;
  const showInvalid = step >= 2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 flex flex-col justify-between gap-7"
    >
      <h1 className="text-[38px] md:text-[64px] font-extrabold leading-[1.12] text-slate-900 pb-4 border-b border-slate-200">
        Bài tập: Phân loại tên biến
      </h1>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch content-center">
        {DECK_CONFIG.exercise1Names.map((item, idx) => {
          const reveal = (item.valid && showValid) || (!item.valid && showInvalid);
          const isLastCentered = DECK_CONFIG.exercise1Names.length % 2 === 1 && idx === DECK_CONFIG.exercise1Names.length - 1;
          return (
            <div
              key={item.name}
              className={`rounded-2xl border-2 border-slate-200 bg-slate-50 px-6 py-5 flex items-center gap-5 min-h-[175px] ${
                isLastCentered ? 'md:col-span-2 md:w-1/2 md:mx-auto' : ''
              }`}
            >
              <span className="font-mono text-[28px] md:text-[48px] font-extrabold text-blue-700 shrink-0 self-start pt-1.5 leading-none">
                {item.letter}.
              </span>
              <div className="flex-1 min-w-0">
                <IdentifierScannerVisual
                  value={item.name}
                  compact
                  revealStatus={reveal}
                />
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
