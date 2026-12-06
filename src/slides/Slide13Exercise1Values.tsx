import { motion } from 'framer-motion';
import { DECK_CONFIG, getSpringTransition, type SlideProps } from '../config/deckConfig';

function ShortArrowSvg({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 42 22" className="w-9 h-5 shrink-0" aria-hidden="true">
      <line x1="2" y1="11" x2="28" y2="11" stroke={color} strokeWidth="4" strokeLinecap="round" />
      <polygon points="25,3 40,11 25,19" fill={color} />
    </svg>
  );
}

export function Slide13Exercise1Values({ step, setStep }: SlideProps) {
  const anim = DECK_CONFIG.enableVisualAnimations;

  const q2Lines = [
    { targetStep: 1, code: 'x = 10' },
    { targetStep: 2, code: 'y = x**2 - 1' },
    { targetStep: 3, code: 'x = x / 2 + y' }
  ];

  const q2Tracing = step >= 1 && step <= 3;
  const q3Tracing = step >= 4 && step <= 6;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 min-h-0 flex flex-col justify-between gap-5"
    >
      {/* Header + Step button */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3.5 border-b border-slate-200">
        <h1 className="text-[34px] md:text-[58px] font-extrabold leading-[1.12] text-slate-900">
          Bài tập: Tính giá trị biến
        </h1>

        <button
          type="button"
          onClick={() => setStep(step < 6 ? step + 1 : 0)}
          className="px-6 py-2 rounded-xl bg-[#1D4ED8] hover:bg-blue-600 text-white text-[20px] md:text-[32px] font-extrabold transition-colors"
        >
          {step >= 6 ? 'Chạy lại' : `Bước tiếp (${step}/6)`}
        </button>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-10 items-stretch">
        {/* Left Column: Câu 2 */}
        <div className="flex flex-col justify-between gap-4">
          <h2 className="text-[28px] md:text-[46px] font-extrabold text-slate-900 leading-none">
            Câu 2
          </h2>

          <div className="bg-slate-50 border border-slate-300 rounded-2xl p-4 flex flex-col gap-2">
            {q2Lines.map((ln) => {
              const isCurrent = step === ln.targetStep;
              const dimmed = q2Tracing && !isCurrent;
              return (
                <button
                  key={ln.code}
                  type="button"
                  onClick={() => setStep(ln.targetStep)}
                  className={`text-left font-mono text-[24px] md:text-[46px] font-bold px-5 py-2 rounded-xl border-l-8 whitespace-nowrap transition-all ${
                    isCurrent
                      ? 'bg-blue-50 border-[#1D4ED8] text-slate-900 opacity-100 shadow-sm'
                      : dimmed
                        ? 'bg-transparent border-transparent text-slate-500 opacity-40 hover:opacity-75'
                        : 'bg-white border-blue-200 text-slate-900 opacity-95 hover:border-[#1D4ED8]'
                  }`}
                >
                  {ln.code}
                </button>
              );
            })}
          </div>

          {/* Dynamic Trace Panel for Câu 2 */}
          <div className="min-h-[142px] rounded-2xl bg-slate-50 border-2 border-slate-200 px-5 py-3.5 flex flex-col justify-center gap-2">
            {step === 0 && (
              <div className="text-[20px] md:text-[32px] font-bold text-slate-500">
                Nhấn Space hoặc bấm từng dòng để chạy vết
              </div>
            )}

            {step === 1 && (
              <motion.div
                initial={anim ? { opacity: 0, x: -8 } : false}
                animate={{ opacity: 1, x: 0 }}
                transition={getSpringTransition()}
                className="text-[22px] md:text-[38px] font-bold text-slate-900"
              >
                <span className="font-mono text-[#1D4ED8] font-extrabold">x = 10</span> → Lưu <span className="font-mono font-extrabold">10</span> vào ô nhớ <span className="font-mono font-extrabold">x</span>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                initial={anim ? { opacity: 0, x: -8 } : false}
                animate={{ opacity: 1, x: 0 }}
                transition={getSpringTransition()}
                className="font-mono text-[22px] md:text-[36px] font-extrabold text-[#1D4ED8]"
              >
                y = 10**2 - 1 → 100 - 1 → <span className="px-3 py-0.5 rounded-lg bg-blue-100">99</span>
              </motion.div>
            )}

            {step >= 3 && (
              <motion.div
                initial={anim ? { opacity: 0, x: -8 } : false}
                animate={{ opacity: 1, x: 0 }}
                transition={getSpringTransition()}
                className="flex flex-col gap-1.5"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-[20px] md:text-[34px] font-extrabold px-3 py-0.5 rounded-lg bg-blue-100 text-[#1D4ED8]">
                    10 / 2 → 5.0
                  </span>
                  <span className="px-3 py-0.5 rounded-lg bg-[#1D4ED8] text-white text-[18px] md:text-[26px] font-extrabold">
                    / luôn ra số thực
                  </span>
                </div>
                <div className="font-mono text-[22px] md:text-[38px] font-extrabold text-[#047857]">
                  5.0 + 99 → 104.0
                </div>
              </motion.div>
            )}
          </div>

          {/* Memory Boxes: [x] and [y] */}
          <div className="grid grid-cols-2 gap-5">
            <div
              className={`border-4 rounded-2xl overflow-hidden bg-white text-center transition-colors ${
                step >= 3 ? 'border-[#047857]' : step >= 1 ? 'border-[#1D4ED8]' : 'border-slate-300'
              }`}
            >
              <div
                className={`font-mono text-[24px] md:text-[38px] font-extrabold text-white py-1 ${
                  step >= 3 ? 'bg-[#047857]' : step >= 1 ? 'bg-[#1D4ED8]' : 'bg-slate-400'
                }`}
              >
                x
              </div>
              <div className="py-3 px-3 flex items-center justify-center gap-2.5 font-mono text-[30px] md:text-[52px] font-extrabold leading-none min-h-[78px]">
                {step === 0 && <span className="text-slate-400">?</span>}
                {(step === 1 || step === 2) && <span className="text-slate-900">10</span>}
                {step >= 3 && (
                  <>
                    <span className="line-through text-red-700 opacity-35 text-[24px] md:text-[38px]">10</span>
                    <span className="text-[#047857]">104.0</span>
                    <span className="font-sans text-[16px] md:text-[24px] font-bold text-[#047857]">(thực)</span>
                  </>
                )}
              </div>
            </div>

            <div
              className={`border-4 rounded-2xl overflow-hidden bg-white text-center transition-colors ${
                step >= 2 ? 'border-[#1D4ED8]' : 'border-slate-300'
              }`}
            >
              <div
                className={`font-mono text-[24px] md:text-[38px] font-extrabold text-white py-1 ${
                  step >= 2 ? 'bg-[#1D4ED8]' : 'bg-slate-400'
                }`}
              >
                y
              </div>
              <div className="py-3 px-3 flex items-center justify-center font-mono text-[30px] md:text-[52px] font-extrabold leading-none min-h-[78px]">
                {step < 2 ? <span className="text-slate-400">?</span> : <span className="text-[#1D4ED8]">99</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Câu 3 */}
        <div className="flex flex-col justify-between gap-4 md:border-l md:border-slate-200 md:pl-10">
          <h2 className="text-[28px] md:text-[46px] font-extrabold text-slate-900 leading-none">
            Câu 3
          </h2>

          <div className="bg-slate-50 border border-slate-300 rounded-2xl p-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setStep(4)}
              className={`text-left font-mono text-[24px] md:text-[46px] font-bold px-5 py-2.5 rounded-xl border-l-8 whitespace-nowrap transition-all ${
                step === 4
                  ? 'bg-blue-50 border-[#1D4ED8] text-slate-900 opacity-100 shadow-sm'
                  : q3Tracing
                    ? 'bg-transparent border-transparent text-slate-500 opacity-45 hover:opacity-75'
                    : 'bg-white border-blue-200 text-slate-900 opacity-95 hover:border-[#1D4ED8]'
              }`}
            >
              a, b = 2, 3
            </button>

            <button
              type="button"
              onClick={() => setStep(step === 5 ? 6 : 5)}
              className={`text-left font-mono text-[24px] md:text-[46px] font-bold px-5 py-2.5 rounded-xl border-l-8 whitespace-nowrap transition-all ${
                step === 5 || step === 6
                  ? 'bg-blue-50 border-[#1D4ED8] text-slate-900 opacity-100 shadow-sm'
                  : q3Tracing
                    ? 'bg-transparent border-transparent text-slate-500 opacity-45 hover:opacity-75'
                    : 'bg-white border-blue-200 text-slate-900 opacity-95 hover:border-[#1D4ED8]'
              }`}
            >
              a, b = a + b, a - b
            </button>
          </div>

          {/* Dynamic Trace Panel for Câu 3 */}
          <div className="min-h-[142px] rounded-2xl bg-slate-50 border-2 border-slate-200 px-5 py-3.5 flex flex-col justify-center gap-2">
            {step < 4 && (
              <div className="text-[20px] md:text-[32px] font-bold text-slate-500">
                Nhấn Space hoặc bấm từng dòng để chạy vết
              </div>
            )}

            {step === 4 && (
              <motion.div
                initial={anim ? { opacity: 0, x: -8 } : false}
                animate={{ opacity: 1, x: 0 }}
                transition={getSpringTransition()}
                className="font-mono text-[22px] md:text-[38px] font-extrabold text-[#1D4ED8]"
              >
                Gán đồng thời: a = 2, b = 3
              </motion.div>
            )}

            {step >= 5 && (
              <motion.div
                initial={anim ? { opacity: 0, x: -8 } : false}
                animate={{ opacity: 1, x: 0 }}
                transition={getSpringTransition()}
                className="flex flex-col gap-2"
              >
                <div className="flex items-center gap-3 font-mono text-[20px] md:text-[36px] font-extrabold text-[#1D4ED8]">
                  <span>a + b = 2 + 3 = 5</span>
                  <ShortArrowSvg color="#1D4ED8" />
                  <span className="px-2.5 py-0.5 rounded-lg bg-blue-100">ô a</span>
                </div>
                <div className="flex items-center gap-3 font-mono text-[20px] md:text-[36px] font-extrabold text-[#B45309]">
                  <span>a - b = 2 - 3 = -1</span>
                  <ShortArrowSvg color="#B45309" />
                  <span className="px-2.5 py-0.5 rounded-lg bg-amber-100">ô b</span>
                </div>
              </motion.div>
            )}
          </div>

          {/* Memory Boxes: [a] and [b] */}
          <div className="grid grid-cols-2 gap-5">
            <div
              className={`border-4 rounded-2xl overflow-hidden bg-white text-center transition-colors ${
                step >= 6 ? 'border-[#047857]' : step >= 4 ? 'border-[#1D4ED8]' : 'border-slate-300'
              }`}
            >
              <div
                className={`font-mono text-[24px] md:text-[38px] font-extrabold text-white py-1 ${
                  step >= 6 ? 'bg-[#047857]' : step >= 4 ? 'bg-[#1D4ED8]' : 'bg-slate-400'
                }`}
              >
                a
              </div>
              <div className="py-3 px-3 flex items-center justify-center gap-3 font-mono text-[30px] md:text-[52px] font-extrabold leading-none min-h-[78px]">
                {step < 4 && <span className="text-slate-400">?</span>}
                {(step === 4 || step === 5) && <span className="text-[#1D4ED8]">2</span>}
                {step >= 6 && (
                  <>
                    <span className="line-through text-red-700 opacity-35 text-[24px] md:text-[38px]">2</span>
                    <span className="text-[#047857]">5</span>
                  </>
                )}
              </div>
            </div>

            <div
              className={`border-4 rounded-2xl overflow-hidden bg-white text-center transition-colors ${
                step >= 6 ? 'border-[#047857]' : step >= 4 ? 'border-[#1D4ED8]' : 'border-slate-300'
              }`}
            >
              <div
                className={`font-mono text-[24px] md:text-[38px] font-extrabold text-white py-1 ${
                  step >= 6 ? 'bg-[#047857]' : step >= 4 ? 'bg-[#1D4ED8]' : 'bg-slate-400'
                }`}
              >
                b
              </div>
              <div className="py-3 px-3 flex items-center justify-center gap-3 font-mono text-[30px] md:text-[52px] font-extrabold leading-none min-h-[78px]">
                {step < 4 && <span className="text-slate-400">?</span>}
                {(step === 4 || step === 5) && <span className="text-[#1D4ED8]">3</span>}
                {step >= 6 && (
                  <>
                    <span className="line-through text-red-700 opacity-35 text-[24px] md:text-[38px]">3</span>
                    <span className="text-[#047857]">-1</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
