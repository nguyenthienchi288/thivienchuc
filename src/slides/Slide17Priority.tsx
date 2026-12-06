import { motion } from 'framer-motion';
import { type SlideProps } from '../config/deckConfig';
import { PowerCollapseVisual } from '../components/visuals/PowerCollapseVisual';

export function Slide17Priority({ step }: SlideProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 flex flex-col justify-between gap-8"
    >
      <h1 className="text-[38px] md:text-[64px] font-extrabold leading-[1.12] text-slate-900 pb-5 border-b border-slate-200">
        Thứ tự ưu tiên phép toán
      </h1>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        {/* Left: 4-tier Pyramid >= 50px */}
        <div className="flex flex-col items-center gap-5">
          <div className="w-[56%] bg-blue-700 text-white rounded-2xl px-7 py-5 text-center text-[28px] md:text-[50px] font-extrabold leading-tight">
            1. ( )
          </div>
          <div className="w-[70%] bg-blue-50 border-2 border-blue-700 text-slate-900 rounded-2xl px-7 py-5 text-center text-[28px] md:text-[50px] font-extrabold leading-tight">
            2. **
          </div>
          <div className="w-[85%] bg-slate-50 border-2 border-slate-300 text-slate-900 rounded-2xl px-7 py-5 text-center text-[28px] md:text-[50px] font-extrabold leading-tight">
            3. * , / , // , %
          </div>
          <div className="w-full bg-slate-50 border-2 border-slate-300 text-slate-900 rounded-2xl px-7 py-5 text-center text-[28px] md:text-[50px] font-extrabold leading-tight">
            4. + , -
          </div>
        </div>

        <div className="md:border-l md:border-slate-200 md:pl-12">
          <PowerCollapseVisual step={step} />
        </div>
      </div>
    </motion.div>
  );
}
