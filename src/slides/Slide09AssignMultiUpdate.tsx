import { motion } from 'framer-motion';
import { DECK_CONFIG, type SlideProps } from '../config/deckConfig';
import { AssignmentPipelineVisual } from '../components/visuals/AssignmentPipelineVisual';

export function Slide09AssignMultiUpdate({ step, setStep }: SlideProps) {
  const isUpdate = step >= 2;
  const mode = DECK_CONFIG.assignMultiModes[isUpdate ? 1 : 0];
  const parallelApplied = step >= 1;
  const updateStage = step <= 2 ? 1 : 2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 flex flex-col justify-between gap-8"
    >
      <h1 className="text-[38px] md:text-[64px] font-extrabold leading-[1.12] text-slate-900 pb-5 border-b border-slate-200">
        Gán nhiều biến &amp; Gán cập nhật
      </h1>

      <div className="flex-1 flex flex-col justify-center gap-10">
        <div className="font-mono text-[32px] md:text-[58px] font-bold text-center bg-slate-50 border border-slate-300 border-l-8 border-l-blue-700 rounded-2xl py-6 px-8 text-slate-900">
          {mode.code}
        </div>

        <AssignmentPipelineVisual
          variant={isUpdate ? 'update' : 'parallel'}
          mode={mode}
          applied={parallelApplied}
          updateStage={isUpdate ? (updateStage as 1 | 2) : 0}
          onAdvance={() => setStep(step < 3 ? step + 1 : 0)}
        />

        <p className="text-[28px] md:text-[50px] font-semibold text-slate-700 text-center">
          {mode.note}
        </p>
      </div>
    </motion.div>
  );
}
