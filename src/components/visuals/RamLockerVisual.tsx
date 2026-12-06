import { AnimatePresence, motion } from 'framer-motion';
import { DECK_CONFIG, getSpringTransition, getTweenTransition } from '../../config/deckConfig';

interface RamLockerVisualProps {
  valueCode: string;
  typeName: string;
  onCycle: () => void;
}

const TYPE_STYLES: Record<string, { bar: string; badge: string }> = {
  int: { bar: 'bg-blue-700', badge: 'bg-blue-50 text-blue-700 border-blue-300' },
  float: { bar: 'bg-emerald-700', badge: 'bg-emerald-50 text-emerald-700 border-emerald-300' },
  str: { bar: 'bg-amber-700', badge: 'bg-amber-50 text-amber-800 border-amber-300' }
};

export function RamLockerVisual({ valueCode, typeName, onCycle }: RamLockerVisualProps) {
  const anim = DECK_CONFIG.enableVisualAnimations;
  const style = TYPE_STYLES[typeName] ?? TYPE_STYLES.int;

  return (
    <div onClick={onCycle} className="cursor-pointer flex flex-col items-center gap-6 w-full">
      {/* Immovable Locker Frame + Fixed Label n */}
      <div className="w-full max-w-[600px] border-4 border-slate-900 rounded-3xl overflow-hidden bg-slate-50 shadow-sm">
        <div className="bg-slate-900 text-white px-8 py-5 font-mono text-[28px] md:text-[50px] font-extrabold flex justify-between items-center">
          <span>Biến: n</span>
          <span className="text-slate-300">RAM</span>
        </div>

        {/* Sliding Data Block */}
        <div className="p-8 min-h-[210px] flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={valueCode}
              initial={anim ? { opacity: 0, x: -70 } : false}
              animate={{ opacity: 1, x: 0 }}
              exit={anim ? { opacity: 0, x: 70 } : undefined}
              transition={getSpringTransition()}
              className="w-full bg-white border-2 border-slate-300 rounded-2xl overflow-hidden shadow-sm"
            >
              <div className={`h-3 w-full ${style.bar}`} />
              <div className="py-8 px-6 text-center font-mono text-[42px] md:text-[74px] font-extrabold text-slate-900 leading-none">
                {valueCode}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Flipping Type Pill */}
      <AnimatePresence mode="wait">
        <motion.div
          key={typeName}
          initial={anim ? { opacity: 0, rotateX: -75 } : false}
          animate={{ opacity: 1, rotateX: 0 }}
          exit={anim ? { opacity: 0, rotateX: 75 } : undefined}
          transition={getTweenTransition(0.22)}
          className={`font-mono text-[26px] md:text-[50px] font-extrabold px-8 py-3 rounded-2xl border-2 ${style.badge}`}
        >
          &lt;class &apos;{typeName}&apos;&gt;
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
