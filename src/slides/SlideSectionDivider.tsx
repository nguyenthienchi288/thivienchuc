import { motion } from 'framer-motion';

interface SlideSectionDividerProps {
  sectionLabel: string;
  title: string;
}

export function SlideSectionDivider({ sectionLabel, title }: SlideSectionDividerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 flex flex-col justify-center gap-8 px-6"
    >
      <div className="text-[32px] md:text-[54px] font-extrabold tracking-[0.12em] text-blue-700 uppercase">
        {sectionLabel}
      </div>

      <h1 className="text-[52px] md:text-[116px] font-extrabold leading-[1.08] tracking-tight text-slate-900">
        {title}
      </h1>

      <div className="w-40 h-2 bg-blue-700 rounded-full" />
    </motion.div>
  );
}
