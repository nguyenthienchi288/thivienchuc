import { motion } from 'framer-motion';
import { DECK_CONFIG, type SlideProps } from '../config/deckConfig';
import { WorksheetLayoutVisual } from '../components/visuals/WorksheetLayoutVisual';

export function SlideWorksheetGuide2({
  step,
  setStep,
  timerRemaining,
  timerRunning,
  toggleTimer,
  resetTimer
}: SlideProps) {
  const cfg = DECK_CONFIG.worksheetGuides.guide2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 min-h-0 flex flex-col"
    >
      <WorksheetLayoutVisual
        slideTitle={cfg.slideTitle}
        faceLabel={cfg.faceLabel}
        sheetTitle={cfg.sheetTitle}
        sgkRef={cfg.sgkRef}
        sideItems={cfg.sideItems}
        centerItems={cfg.centerItems}
        activePhase={Math.min(2, step)}
        onSelectPhase={setStep}
        timerRemaining={timerRemaining}
        timerRunning={timerRunning}
        onToggleTimer={toggleTimer}
        onResetTimer={resetTimer}
      />
    </motion.div>
  );
}
