import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { DECK_CONFIG, getSpringTransition, type SlideProps } from '../config/deckConfig';

export function Slide19Exercise2Expr({ step, setStep }: SlideProps) {
  const anim = DECK_CONFIG.enableVisualAnimations;
  const isStringPhase = step >= 7;
  const [fixedMul, setFixedMul] = useState(false);

  useEffect(() => {
    if (isStringPhase || step < 5) setFixedMul(false);
  }, [isStringPhase, step]);

  const aSteps = [
    { target: 1, tag: 'B1 (//)', expr: '(12 - 5) ** 2 - 1', done: false },
    { target: 2, tag: 'B2 (ngoặc)', expr: '7 ** 2 - 1', done: false },
    { target: 3, tag: 'B3 (**)', expr: '49 - 1', done: false },
    { target: 4, tag: 'Kết quả', expr: '= 48', done: true }
  ];

  const revealedASteps = aSteps.filter((s) => step >= s.target);
  const focusNumB = step >= 5 && step <= 6;
  const focusStrB = step >= 10;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 min-h-0 flex flex-col justify-between gap-5"
    >
      {/* Header + Phase Switcher */}
      <div className="flex items-center justify-between gap-4 pb-3.5 border-b border-slate-200 [.mobile-stage_&]:flex-wrap">
        <h1 className="text-[58px] [.mobile-stage_&]:text-[32px] font-extrabold leading-[1.12] text-slate-900">
          Bài tập: Biểu thức số &amp; Xâu
        </h1>

        <div className="flex items-center gap-3 [.mobile-stage_&]:flex-wrap">
          <button
            type="button"
            onClick={() => setStep(0)}
            className={`px-5 py-2 rounded-xl border-2 text-[32px] [.mobile-stage_&]:text-[18px] font-extrabold transition-colors whitespace-nowrap ${
              !isStringPhase
                ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white shadow-sm'
                : 'bg-slate-50 border-slate-300 text-slate-800 hover:border-[#1D4ED8]'
            }`}
          >
            Câu 2: Phần Số học
          </button>

          <button
            type="button"
            onClick={() => setStep(7)}
            className={`px-5 py-2 rounded-xl border-2 text-[32px] [.mobile-stage_&]:text-[18px] font-extrabold transition-colors whitespace-nowrap ${
              isStringPhase
                ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white shadow-sm'
                : 'bg-slate-50 border-slate-300 text-slate-800 hover:border-[#1D4ED8]'
            }`}
          >
            Câu 3: Phần Xâu
          </button>
        </div>
      </div>

      {!isStringPhase ? (
        <div className="flex-1 min-h-0 flex flex-col justify-center gap-6">
          {/* Câu a: (12 - 10 // 2) ** 2 - 1 — Focused step-by-step priority trace */}
          <div
            onClick={() => setStep(step < 4 ? step + 1 : 1)}
            className={`cursor-pointer rounded-3xl border-2 border-slate-300 border-l-8 border-l-[#1D4ED8] bg-slate-50 px-7 py-5 flex flex-col gap-4 transition-opacity duration-200 ${
              focusNumB ? 'opacity-40 hover:opacity-80' : 'opacity-100'
            }`}
          >
            <div className="flex items-center justify-between gap-4 [.mobile-stage_&]:flex-wrap">
              <div className="font-mono text-[52px] [.mobile-stage_&]:text-[24px] font-extrabold text-slate-900 leading-tight">
                <span>a) </span>
                <span className={step === 2 ? 'px-2.5 py-0.5 rounded-xl bg-blue-100 text-[#1D4ED8]' : ''}>
                  (12 -{' '}
                  <span className={step === 1 ? 'px-2.5 py-0.5 rounded-xl bg-blue-100 text-[#1D4ED8]' : ''}>
                    10 // 2
                  </span>
                  )
                </span>
                <span className={step === 3 ? 'px-2 py-0.5 rounded-xl bg-blue-100 text-[#1D4ED8]' : ''}>
                  {' '}** 2
                </span>
                <span> - 1</span>
              </div>

              {step === 0 && (
                <span className="px-4 py-1 rounded-xl bg-blue-50 border border-blue-200 text-[#1D4ED8] text-[28px] [.mobile-stage_&]:text-[16px] font-extrabold whitespace-nowrap">
                  Nhấn Space để mở từng bước
                </span>
              )}
            </div>

            {revealedASteps.length > 0 && (
              <div className="grid grid-cols-4 [.mobile-stage_&]:grid-cols-1 gap-3.5">
                {revealedASteps.map((s) => {
                  const current = step === s.target;
                  return (
                    <motion.button
                      key={s.tag}
                      type="button"
                      initial={anim ? { opacity: 0, y: 6 } : false}
                      animate={{ opacity: 1, y: 0 }}
                      transition={getSpringTransition()}
                      onClick={(e) => {
                        e.stopPropagation();
                        setStep(s.target);
                      }}
                      className={`rounded-2xl border-2 px-4 py-3 text-left transition-all flex flex-col gap-1 ${
                        s.done
                          ? 'bg-emerald-50 border-[#047857] shadow-sm'
                          : current
                            ? 'bg-blue-50 border-[#1D4ED8] shadow-sm'
                            : 'bg-white border-slate-300'
                      }`}
                    >
                      <span
                        className={`text-[26px] [.mobile-stage_&]:text-[16px] font-extrabold leading-none ${
                          s.done ? 'text-[#047857]' : 'text-[#1D4ED8]'
                        }`}
                      >
                        {s.tag}
                      </span>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-[38px] [.mobile-stage_&]:text-[20px] font-extrabold whitespace-nowrap leading-tight ${
                            s.done ? 'text-[#047857]' : 'text-slate-900'
                          }`}
                        >
                          {s.expr}
                        </span>
                        {s.done && (
                          <span className="px-2.5 py-0.5 rounded-lg bg-[#047857] text-white text-[24px] [.mobile-stage_&]:text-[14px] font-extrabold">
                            Đúng
                          </span>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Câu b: (13 + 45**2)(30//12 - 5/2) — focused missing * detection + interactive fix */}
          <div
            onClick={() => setStep(step < 5 ? 5 : step === 5 ? 6 : 5)}
            className={`cursor-pointer rounded-3xl border-2 border-l-8 px-7 py-5 flex flex-col gap-4 transition-all ${
              !focusNumB ? 'opacity-35 hover:opacity-80' : 'opacity-100'
            } ${
              fixedMul
                ? 'bg-emerald-50/40 border-[#047857] border-l-[#047857]'
                : 'bg-slate-50 border-slate-300 border-l-[#B91C1C]'
            }`}
          >
            <div className="flex items-center justify-between gap-4 [.mobile-stage_&]:flex-wrap">
              <div className="font-mono text-[50px] [.mobile-stage_&]:text-[22px] font-extrabold text-slate-900 flex flex-wrap items-center leading-tight">
                <span className="mr-2">b)</span>
                <span>(13 + 45**2</span>
                {fixedMul ? (
                  <>
                    <span>)</span>
                    <motion.span
                      initial={anim ? { scale: 0.5, opacity: 0 } : false}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={getSpringTransition()}
                      className="mx-3 px-4 py-0.5 rounded-xl bg-[#047857] text-white font-extrabold"
                    >
                      *
                    </motion.span>
                    <span>(</span>
                  </>
                ) : (
                  <span
                    className={`relative inline-flex items-center transition-all ${
                      step >= 5
                        ? 'mx-1.5 px-2.5 py-0.5 rounded-full bg-red-100 ring-4 ring-[#B91C1C] text-[#B91C1C]'
                        : ''
                    }`}
                  >
                    )(
                  </span>
                )}
                <span>30//12 - 5/2)</span>
              </div>

              {step >= 5 && !fixedMul && (
                <div className="flex items-center gap-2 px-4 py-1.5 rounded-xl bg-red-100 border-2 border-[#B91C1C] text-[#B91C1C] text-[32px] [.mobile-stage_&]:text-[18px] font-extrabold whitespace-nowrap">
                  <svg viewBox="0 0 36 22" className="w-8 h-5 shrink-0" aria-hidden="true">
                    <line x1="34" y1="11" x2="12" y2="11" stroke="#B91C1C" strokeWidth="4" strokeLinecap="round" />
                    <polygon points="15,3 2,11 15,19" fill="#B91C1C" />
                  </svg>
                  <span>Thiếu dấu *</span>
                </div>
              )}
            </div>

            {step >= 6 && (
              <motion.div
                initial={anim ? { opacity: 0, y: 6 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={getSpringTransition()}
                className="flex items-center justify-between gap-4 pt-1 [.mobile-stage_&]:flex-wrap"
              >
                <div
                  className={`px-6 py-2.5 rounded-2xl border-l-8 text-[38px] [.mobile-stage_&]:text-[20px] font-extrabold leading-tight ${
                    fixedMul
                      ? 'bg-emerald-50 border-[#047857] text-[#047857]'
                      : 'bg-red-50 border-[#B91C1C] text-[#B91C1C]'
                  }`}
                >
                  {fixedMul
                    ? 'Đã sửa hợp lệ: (13 + 45**2) * (30//12 - 5/2)'
                    : 'Sai cú pháp → TypeError'}
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFixedMul((v) => !v);
                  }}
                  className={`px-5 py-2.5 rounded-xl text-[30px] [.mobile-stage_&]:text-[18px] font-extrabold transition-colors whitespace-nowrap ${
                    fixedMul
                      ? 'bg-slate-200 hover:bg-slate-300 text-slate-900'
                      : 'bg-[#047857] hover:bg-emerald-600 text-white shadow-sm'
                  }`}
                >
                  {fixedMul ? 'Xem lại lỗi thiếu *' : 'Sửa bằng cách thêm *'}
                </button>
              </motion.div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col justify-center gap-6">
          {/* Xâu a: "" * 20 + "010" */}
          <div
            onClick={() => setStep(step < 8 ? 8 : step === 8 ? 9 : 8)}
            className={`cursor-pointer rounded-3xl border-2 border-slate-300 border-l-8 border-l-[#1D4ED8] bg-slate-50 px-7 py-5 flex flex-col gap-4 transition-opacity duration-200 ${
              focusStrB ? 'opacity-40 hover:opacity-80' : 'opacity-100'
            }`}
          >
            <div className="flex items-center justify-between gap-4 [.mobile-stage_&]:flex-wrap">
              <div className="font-mono text-[50px] [.mobile-stage_&]:text-[24px] font-extrabold text-slate-900 leading-tight">
                <span>a) </span>
                <span className={step === 8 ? 'px-3 py-0.5 rounded-xl bg-amber-100 text-[#B45309]' : ''}>
                  &quot;&quot; * 20
                </span>
                <span> + &quot;010&quot;</span>
              </div>

              <span className="px-4 py-1 rounded-xl bg-blue-50 border border-blue-200 text-[#1D4ED8] text-[28px] [.mobile-stage_&]:text-[16px] font-extrabold whitespace-nowrap">
                Làm * trước +
              </span>
            </div>

            {step >= 8 && (
              <div className="flex flex-wrap items-center gap-4 font-mono text-[42px] [.mobile-stage_&]:text-[22px] font-extrabold">
                <div className="flex items-center gap-3">
                  <span className="px-5 py-2 rounded-2xl border-4 border-dashed border-[#B45309] bg-amber-50 text-[#B45309]">
                    &quot;&quot;
                  </span>
                  <span className="font-sans text-[28px] [.mobile-stage_&]:text-[16px] font-bold text-[#B45309]">
                    (Lặp 20 lần vẫn rỗng)
                  </span>
                </div>

                {step >= 9 && (
                  <motion.div
                    initial={anim ? { opacity: 0, x: -10 } : false}
                    animate={{ opacity: 1, x: 0 }}
                    transition={getSpringTransition()}
                    className="flex flex-wrap items-center gap-3"
                  >
                    <span className="text-slate-500">+</span>
                    <span className="px-5 py-2 rounded-2xl border-4 border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]">
                      &quot;010&quot;
                    </span>
                    <span className="text-[#047857] font-extrabold">→ Kết quả: &apos;010&apos;</span>
                  </motion.div>
                )}
              </div>
            )}
          </div>

          {/* Xâu b: "10" + "0" * 5 */}
          <div
            onClick={() => setStep(step < 10 ? 10 : step === 10 ? 11 : 10)}
            className={`cursor-pointer rounded-3xl border-2 border-slate-300 border-l-8 border-l-[#1D4ED8] bg-slate-50 px-7 py-5 flex flex-col gap-4 transition-opacity duration-200 ${
              !focusStrB ? 'opacity-35 hover:opacity-80' : 'opacity-100'
            }`}
          >
            <div className="flex items-center justify-between gap-4 [.mobile-stage_&]:flex-wrap">
              <div className="font-mono text-[50px] [.mobile-stage_&]:text-[24px] font-extrabold text-slate-900 leading-tight">
                <span>b) &quot;10&quot; + </span>
                <span className={step === 10 ? 'px-3 py-0.5 rounded-xl bg-blue-100 text-[#1D4ED8]' : ''}>
                  &quot;0&quot; * 5
                </span>
              </div>

              <span className="px-4 py-1 rounded-xl bg-blue-50 border border-blue-200 text-[#1D4ED8] text-[28px] [.mobile-stage_&]:text-[16px] font-extrabold whitespace-nowrap">
                Làm * trước + (KHÔNG cộng &quot;10&quot; + &quot;0&quot; trước)
              </span>
            </div>

            {step >= 10 && (
              <div className="flex flex-col gap-3 font-mono text-[38px] [.mobile-stage_&]:text-[20px] font-extrabold">
                {/* Step 1: 5 cloned cars of "0" to "00000" */}
                <div className="flex flex-wrap items-center gap-2">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <motion.span
                      key={idx}
                      initial={anim ? { scale: 0.75, opacity: 0 } : false}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ ...getSpringTransition(), delay: idx * 0.05 }}
                      className="px-3.5 py-1.5 rounded-xl border-2 border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]"
                    >
                      &quot;0&quot;
                    </motion.span>
                  ))}
                  <span className="text-slate-600 mx-1">→</span>
                  <span className="px-4 py-1.5 rounded-xl bg-blue-100 border-2 border-[#1D4ED8] text-[#1D4ED8]">
                    &quot;00000&quot;
                  </span>
                  <span className="font-sans text-[26px] [.mobile-stage_&]:text-[16px] font-bold text-slate-600">
                    (5 số 0)
                  </span>
                </div>

                {/* Step 2: Join "10" + "00000" to '1000000' */}
                {step >= 11 && (
                  <motion.div
                    initial={anim ? { opacity: 0, y: 6 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={getSpringTransition()}
                    className="flex flex-wrap items-center gap-3 pt-1"
                  >
                    <span className="px-5 py-2 rounded-2xl border-4 border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]">
                      &quot;10&quot;
                    </span>
                    <span className="text-slate-500">+</span>
                    <span className="px-5 py-2 rounded-2xl border-4 border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]">
                      &quot;00000&quot;
                    </span>
                    <span className="text-slate-500">→</span>
                    <span className="px-6 py-2 rounded-2xl bg-[#047857] text-white">
                      &apos;1000000&apos;
                    </span>
                  </motion.div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}
