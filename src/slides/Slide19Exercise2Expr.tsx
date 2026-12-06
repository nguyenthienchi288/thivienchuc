import { motion } from 'framer-motion';
import { type SlideProps } from '../config/deckConfig';

export function Slide19Exercise2Expr({ step }: SlideProps) {
  const isStringPhase = step >= 2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 flex flex-col justify-between gap-8"
    >
      <div className="flex items-end justify-between gap-6 pb-5 border-b border-slate-200">
        <h1 className="text-[38px] md:text-[64px] font-extrabold leading-[1.12] text-slate-900">
          Bài tập: Biểu thức số &amp; Xâu
        </h1>
        <span className="px-5 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-[24px] md:text-[38px] font-extrabold">
          {isStringPhase ? 'Phần Xâu' : 'Phần Số học'}
        </span>
      </div>

      {!isStringPhase ? (
        <div className="flex-1 flex flex-col justify-center gap-12">
          <div className="flex flex-col gap-4">
            <div className="font-mono text-[26px] md:text-[52px] font-bold bg-slate-50 border border-slate-300 border-l-8 border-l-blue-700 rounded-2xl px-8 py-6 text-slate-900">
              a) (12 - 10 // 2) ** 2 - 1
            </div>
            {step >= 1 && (
              <div className="bg-blue-50 border-l-8 border-blue-700 rounded-r-xl px-8 py-4 font-mono text-[26px] md:text-[50px] font-extrabold text-slate-900">
                Đúng → 48
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <div className="font-mono text-[26px] md:text-[52px] font-bold bg-slate-50 border border-slate-300 border-l-8 border-l-blue-700 rounded-2xl px-8 py-6 text-slate-900">
              b) (13 + 45**2)(30//12 - 5/2)
            </div>
            {step >= 1 && (
              <div className="bg-red-50 border-l-8 border-red-700 rounded-r-xl px-8 py-4 text-[26px] md:text-[50px] font-extrabold text-red-800">
                Sai: thiếu dấu * → TypeError
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-center gap-12">
          <div className="flex flex-col gap-4">
            <div className="font-mono text-[26px] md:text-[52px] font-bold bg-slate-50 border border-slate-300 border-l-8 border-l-blue-700 rounded-2xl px-8 py-6 text-slate-900">
              a) &quot;&quot; * 20 + &quot;010&quot;
            </div>
            {step >= 3 && (
              <div className="bg-blue-50 border-l-8 border-blue-700 rounded-r-xl px-8 py-4 font-mono text-[26px] md:text-[50px] font-extrabold text-slate-900">
                Kết quả: &apos;010&apos;
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <div className="font-mono text-[26px] md:text-[52px] font-bold bg-slate-50 border border-slate-300 border-l-8 border-l-blue-700 rounded-2xl px-8 py-6 text-slate-900">
              b) &quot;10&quot; + &quot;0&quot; * 5
            </div>
            {step >= 3 && (
              <div className="bg-blue-50 border-l-8 border-blue-700 rounded-r-xl px-8 py-4 font-mono text-[26px] md:text-[50px] font-extrabold text-slate-900">
                Kết quả: &apos;1000000&apos;
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}
