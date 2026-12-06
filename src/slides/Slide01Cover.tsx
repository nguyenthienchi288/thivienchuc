import { motion } from 'framer-motion';
import { DECK_CONFIG } from '../config/deckConfig';
import { CoverMemoryGraphic } from '../components/visuals/CoverMemoryGraphic';

export function Slide01Cover() {
  const { cover } = DECK_CONFIG;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="flex-1 grid grid-cols-1 md:grid-cols-[1.18fr_0.82fr] gap-12 items-center px-6"
    >
      <div className="flex flex-col justify-center gap-10">
        <div className="text-[24px] md:text-[38px] font-bold tracking-[0.16em] text-blue-700 uppercase">
          {cover.kicker}
        </div>

        <h1 className="text-[52px] md:text-[116px] font-extrabold leading-[1.08] tracking-tight text-slate-900">
          {cover.title}
        </h1>

        <div className="w-40 h-2 bg-blue-700 rounded-full" />
      </div>

      <div className="flex items-center justify-center">
        <CoverMemoryGraphic />
      </div>
    </motion.div>
  );
}
