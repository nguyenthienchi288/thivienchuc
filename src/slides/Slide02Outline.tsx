import { motion } from 'framer-motion';
import { DECK_CONFIG, type SlideKey } from '../config/deckConfig';

interface Slide02OutlineProps {
  onJumpSlide: (slideKey: SlideKey) => void;
}

export function Slide02Outline({ onJumpSlide }: Slide02OutlineProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 flex flex-col justify-between gap-10"
    >
      <h1 className="text-[40px] md:text-[72px] font-extrabold leading-[1.12] text-slate-900 pb-6 border-b border-slate-200">
        Bố cục bài học
      </h1>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-12 items-center py-6">
        {DECK_CONFIG.outline.map((item) => (
          <button
            key={item.slideKey}
            type="button"
            onClick={() => onJumpSlide(item.slideKey)}
            className="text-left group flex items-baseline gap-8 py-6 px-8 rounded-2xl border border-slate-200 hover:border-blue-700 bg-slate-50/70 hover:bg-blue-50/50 transition-colors"
          >
            <span className="font-mono text-[34px] md:text-[58px] font-extrabold text-blue-700">
              {item.num}
            </span>
            <span className="text-[32px] md:text-[54px] font-bold text-slate-900 group-hover:text-blue-700 transition-colors leading-[1.2]">
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </motion.div>
  );
}
