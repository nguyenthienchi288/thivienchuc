import { motion } from 'framer-motion';
import { type SlideProps } from '../config/deckConfig';

export function Slide13Exercise1Values({ step }: SlideProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 flex flex-col justify-between gap-8"
    >
      <h1 className="text-[38px] md:text-[64px] font-extrabold leading-[1.12] text-slate-900 pb-5 border-b border-slate-200">
        Bài tập: Tính giá trị biến
      </h1>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        {/* Câu 2 */}
        <div className="flex flex-col gap-7">
          <h2 className="text-[30px] md:text-[54px] font-bold text-slate-900">Câu 2</h2>
          <div className="font-mono text-[26px] md:text-[52px] font-semibold leading-[1.5] bg-slate-50 border border-slate-300 border-l-4 border-l-blue-700 rounded-2xl p-8 whitespace-nowrap overflow-x-auto">
            <div>x = 10</div>
            <div>y = x**2 - 1</div>
            <div>x = x / 2 + y</div>
          </div>

          <div
            className={`bg-blue-50 border-l-8 border-blue-700 rounded-r-xl px-7 py-5 font-mono text-[26px] md:text-[50px] font-extrabold text-slate-900 leading-[1.3] transition-opacity duration-200 ${
              step >= 1 ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div>y = 99</div>
            <div>
              x = 104.0 <span className="font-sans font-bold text-blue-700">(số thực)</span>
            </div>
          </div>
        </div>

        {/* Câu 3 */}
        <div className="flex flex-col gap-7 md:border-l md:border-slate-200 md:pl-12">
          <h2 className="text-[30px] md:text-[54px] font-bold text-slate-900">Câu 3</h2>
          <div className="font-mono text-[26px] md:text-[52px] font-semibold leading-[1.5] bg-slate-50 border border-slate-300 border-l-4 border-l-blue-700 rounded-2xl p-8 whitespace-nowrap overflow-x-auto">
            <div>a, b = 2, 3</div>
            <div>a, b = a+b, a-b</div>
          </div>

          <div
            className={`bg-blue-50 border-l-8 border-blue-700 rounded-r-xl px-7 py-5 font-mono text-[28px] md:text-[54px] font-extrabold text-slate-900 transition-opacity duration-200 ${
              step >= 2 ? 'opacity-100' : 'opacity-0'
            }`}
          >
            a = 5, b = -1
          </div>
        </div>
      </div>
    </motion.div>
  );
}
