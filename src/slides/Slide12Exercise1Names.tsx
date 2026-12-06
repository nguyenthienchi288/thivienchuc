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
      className="flex-1 flex flex-col justify-between gap-8"
    >
      <h1 className="text-[38px] md:text-[64px] font-extrabold leading-[1.12] text-slate-900 pb-5 border-b border-slate-200">
        Bài tập: Phân loại tên biến
      </h1>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-7 items-center">
        {DECK_CONFIG.exercise1Names.map((item) => {
          const reveal = (item.valid && showValid) || (!item.valid && showInvalid);
          return (
            <div
              key={item.name}
              className="rounded-2xl border-2 border-slate-200 bg-slate-50 px-6 py-6 flex flex-col justify-center min-h-[210px]"
            >
              <IdentifierScannerVisual
                value={item.name}
                compact
                revealStatus={reveal}
              />
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
