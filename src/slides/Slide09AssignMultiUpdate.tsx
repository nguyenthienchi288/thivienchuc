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
      className="flex-1 flex flex-col justify-between gap-6"
    >
      <h1 className="text-[62px] [.mobile-stage_&]:text-[34px] font-extrabold leading-[1.12] text-slate-900 pb-4 border-b border-slate-200">
        Gán nhiều biến &amp; Gán cập nhật
      </h1>

      <div className="flex-1 flex flex-col justify-center gap-5">
        <div
          className={`font-mono font-extrabold tracking-[0.02em] leading-[1.08] text-center bg-slate-50 border-2 border-slate-300 border-l-[10px] border-l-blue-700 rounded-2xl py-3.5 px-8 [.mobile-stage_&]:px-4 text-slate-900 whitespace-nowrap overflow-x-auto ${
            mode.code.length > 14
              ? 'text-[86px] [.mobile-stage_&]:text-[32px]'
              : 'text-[104px] [.mobile-stage_&]:text-[42px]'
          }`}
        >
          {mode.code}
        </div>

        <AssignmentPipelineVisual
          variant={isUpdate ? 'update' : 'parallel'}
          mode={mode}
          applied={parallelApplied}
          updateStage={isUpdate ? (updateStage as 1 | 2) : 0}
          onAdvance={() => setStep(step < 3 ? step + 1 : 0)}
        />

        <p className="text-[50px] [.mobile-stage_&]:text-[24px] font-semibold text-slate-700 text-center leading-[1.2]">
          {mode.note}
        </p>
      </div>
    </motion.div>
  );
}
