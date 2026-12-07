import { motion } from 'framer-motion';
import { DECK_CONFIG, type SlideProps } from '../config/deckConfig';
import { StringTrainVisual } from '../components/visuals/StringTrainVisual';
import { NotebookFrame } from '../components/NotebookFrame';

export function Slide18Strings({ step, setStep, showNotebookFrame }: SlideProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 min-h-0 flex flex-col justify-between gap-4"
    >
      <h1 className="text-[60px] [.mobile-stage_&]:text-[32px] font-extrabold leading-[1.12] text-slate-900 pb-3.5 border-b border-slate-200">
        Phép toán trên xâu (str)
      </h1>

      <StringTrainVisual step={step} setStep={setStep} />

      <NotebookFrame variant="compact" visible={showNotebookFrame} className="shrink-0">
        <p className="text-[38px] [.mobile-stage_&]:text-[18px] font-bold text-slate-900 leading-[1.24]">
          {DECK_CONFIG.notebookFrameConfig.stringsSummary}
        </p>
      </NotebookFrame>
    </motion.div>
  );
}
