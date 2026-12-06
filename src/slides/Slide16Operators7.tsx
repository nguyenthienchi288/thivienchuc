import { useState } from 'react';
import { motion } from 'framer-motion';
import { DECK_CONFIG, type SlideProps } from '../config/deckConfig';

export function Slide16Operators7({ step, setStep }: SlideProps) {
  const [selectedOp, setSelectedOp] = useState<string | null>(null);
  const { leftMeta, rightMeta, presets } = DECK_CONFIG.operatorsDemo;
  const presetIdx = Math.min(presets.length - 1, step);
  const activePreset = presets[presetIdx];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 min-h-0 flex flex-col justify-between gap-6"
    >
      {/* Header + Interactive Sample Pair Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <h1 className="text-[36px] md:text-[62px] font-extrabold leading-[1.12] text-slate-900">
          7 Phép toán số học
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          {presets.map((p, idx) => {
            const active = idx === presetIdx;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => setStep(idx)}
                className={`px-5 py-2 rounded-xl border-2 text-[20px] md:text-[34px] font-extrabold transition-colors whitespace-nowrap ${
                  active
                    ? p.isFloat
                      ? 'bg-[#047857] border-[#047857] text-white shadow-sm'
                      : 'bg-[#1D4ED8] border-[#1D4ED8] text-white shadow-sm'
                    : 'bg-slate-50 border-slate-300 text-slate-800 hover:border-[#1D4ED8]'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Two Columns: 7 Interactive Operator Rows + Float Rule */}
      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        {/* Left Column: +, -, *, / */}
        <div className="flex flex-col gap-4">
          {leftMeta.map((meta, i) => {
            const isSpotlight = selectedOp === meta.op;
            const anySpotlight = selectedOp !== null;
            return (
              <button
                key={meta.op}
                type="button"
                onClick={() => setSelectedOp(isSpotlight ? null : meta.op)}
                className={`w-full text-left flex items-center justify-between gap-4 px-5 py-4 rounded-2xl border-2 transition-all ${
                  isSpotlight
                    ? 'bg-blue-50 border-[#1D4ED8] shadow-sm opacity-100'
                    : anySpotlight
                      ? 'bg-white border-slate-200 opacity-45 hover:opacity-80'
                      : 'bg-slate-50/70 border-slate-200 hover:border-[#1D4ED8]'
                }`}
              >
                <div className="flex items-baseline gap-4 shrink-0">
                  <span className="w-20 font-mono text-[28px] md:text-[48px] font-extrabold text-[#1D4ED8] leading-none">
                    {meta.op}
                  </span>
                  <span className="text-[20px] md:text-[32px] font-bold text-slate-600 leading-none">
                    {meta.name}
                  </span>
                </div>

                <span
                  className={`font-mono text-[26px] md:text-[48px] font-extrabold leading-none whitespace-nowrap ${
                    activePreset.isFloat ? 'text-[#047857]' : 'text-slate-900'
                  }`}
                >
                  {activePreset.left[i]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Column: //, %, ** + Float Type Rule Callout */}
        <div className="md:border-l md:border-slate-200 md:pl-10 flex flex-col gap-4">
          {rightMeta.map((meta, i) => {
            const isSpotlight = selectedOp === meta.op;
            const anySpotlight = selectedOp !== null;
            return (
              <button
                key={meta.op}
                type="button"
                onClick={() => setSelectedOp(isSpotlight ? null : meta.op)}
                className={`w-full text-left flex items-center justify-between gap-4 px-5 py-4 rounded-2xl border-2 transition-all ${
                  isSpotlight
                    ? 'bg-blue-50 border-[#1D4ED8] shadow-sm opacity-100'
                    : anySpotlight
                      ? 'bg-white border-slate-200 opacity-45 hover:opacity-80'
                      : 'bg-slate-50/70 border-slate-200 hover:border-[#1D4ED8]'
                }`}
              >
                <div className="flex items-baseline gap-4 shrink-0">
                  <span className="w-20 font-mono text-[28px] md:text-[48px] font-extrabold text-[#1D4ED8] leading-none">
                    {meta.op}
                  </span>
                  <span className="text-[20px] md:text-[32px] font-bold text-slate-600 leading-none">
                    {meta.name}
                  </span>
                </div>

                <span
                  className={`font-mono text-[26px] md:text-[48px] font-extrabold leading-none whitespace-nowrap ${
                    activePreset.isFloat ? 'text-[#047857]' : 'text-slate-900'
                  }`}
                >
                  {activePreset.right[i]}
                </span>
              </button>
            );
          })}

          <div
            onClick={() => setStep(activePreset.isFloat ? 0 : 2)}
            className={`cursor-pointer rounded-2xl border-2 border-l-8 px-6 py-4 text-[24px] md:text-[46px] font-extrabold leading-tight transition-all ${
              activePreset.isFloat
                ? 'bg-emerald-50 border-[#047857] border-l-[#047857] text-[#047857] ring-4 ring-emerald-200 opacity-100'
                : 'bg-blue-50 border-blue-200 border-l-[#1D4ED8] text-slate-700 opacity-75 hover:opacity-100'
            }`}
          >
            Có float → kết quả là float
          </div>
        </div>
      </div>
    </motion.div>
  );
}
