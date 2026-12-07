import { useState } from 'react';
import { motion } from 'framer-motion';
import { DECK_CONFIG, type SlideProps } from '../config/deckConfig';
import { NotebookFrame } from '../components/NotebookFrame';

export function Slide16Operators7({ step, setStep, showNotebookFrame }: SlideProps) {
  const [selectedOp, setSelectedOp] = useState<string | null>(null);
  const { leftMeta, rightMeta, presets } = DECK_CONFIG.operatorsDemo;
  const presetIdx = Math.min(presets.length - 1, step);
  const activePreset = presets[presetIdx];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="flex-1 min-h-0 flex flex-col justify-between gap-4"
    >
      <h1 className="text-[60px] [.mobile-stage_&]:text-[34px] font-extrabold leading-[1.12] text-slate-900 pb-3.5 border-b border-slate-200">
        7 Phép toán số học
      </h1>

      {/* Theory Table + Float Rule inside GHI BÀI NotebookFrame */}
      <NotebookFrame
        variant="block"
        visible={showNotebookFrame}
        className="flex-1 min-h-0 flex flex-col justify-center !py-5 !pt-7"
      >
        <div className="grid grid-cols-2 [.mobile-stage_&]:grid-cols-1 gap-8 [.mobile-stage_&]:gap-4 items-center">
          {/* Left Column: +, -, *, / */}
          <div className="flex flex-col gap-3.5">
            {leftMeta.map((meta, i) => {
              const isSpotlight = selectedOp === meta.op;
              const anySpotlight = selectedOp !== null;
              return (
                <button
                  key={meta.op}
                  type="button"
                  onClick={() => setSelectedOp(isSpotlight ? null : meta.op)}
                  className={`w-full text-left flex items-center justify-between gap-4 px-5 py-3.5 rounded-2xl border-2 transition-all ${
                    isSpotlight
                      ? 'bg-blue-50 border-[#1D4ED8] shadow-sm opacity-100'
                      : anySpotlight
                        ? 'bg-white border-slate-200 opacity-45 hover:opacity-80'
                        : 'bg-white border-slate-200 hover:border-[#1D4ED8]'
                  }`}
                >
                  <div className="flex items-baseline gap-4 shrink-0">
                    <span className="w-20 [.mobile-stage_&]:w-12 font-mono text-[46px] [.mobile-stage_&]:text-[24px] font-extrabold text-[#1D4ED8] leading-none">
                      {meta.op}
                    </span>
                    <span className="text-[32px] [.mobile-stage_&]:text-[18px] font-bold text-slate-600 leading-none">
                      {meta.name}
                    </span>
                  </div>

                  <span
                    className={`font-mono text-[46px] [.mobile-stage_&]:text-[22px] font-extrabold leading-none whitespace-nowrap ${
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
          <div className="border-l border-amber-300/70 pl-8 [.mobile-stage_&]:border-l-0 [.mobile-stage_&]:pl-0 flex flex-col gap-3.5">
            {rightMeta.map((meta, i) => {
              const isSpotlight = selectedOp === meta.op;
              const anySpotlight = selectedOp !== null;
              return (
                <button
                  key={meta.op}
                  type="button"
                  onClick={() => setSelectedOp(isSpotlight ? null : meta.op)}
                  className={`w-full text-left flex items-center justify-between gap-4 px-5 py-3.5 rounded-2xl border-2 transition-all ${
                    isSpotlight
                      ? 'bg-blue-50 border-[#1D4ED8] shadow-sm opacity-100'
                      : anySpotlight
                        ? 'bg-white border-slate-200 opacity-45 hover:opacity-80'
                        : 'bg-white border-slate-200 hover:border-[#1D4ED8]'
                  }`}
                >
                  <div className="flex items-baseline gap-4 shrink-0">
                    <span className="w-20 [.mobile-stage_&]:w-12 font-mono text-[46px] [.mobile-stage_&]:text-[24px] font-extrabold text-[#1D4ED8] leading-none">
                      {meta.op}
                    </span>
                    <span className="text-[32px] [.mobile-stage_&]:text-[18px] font-bold text-slate-600 leading-none">
                      {meta.name}
                    </span>
                  </div>

                  <span
                    className={`font-mono text-[46px] [.mobile-stage_&]:text-[22px] font-extrabold leading-none whitespace-nowrap ${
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
              className={`cursor-pointer rounded-2xl border-2 border-l-8 px-6 py-3.5 text-[44px] [.mobile-stage_&]:text-[20px] font-extrabold leading-tight transition-all ${
                activePreset.isFloat
                  ? 'bg-emerald-50 border-[#047857] border-l-[#047857] text-[#047857] ring-4 ring-emerald-200 opacity-100'
                  : 'bg-blue-50 border-blue-200 border-l-[#1D4ED8] text-slate-800 opacity-90 hover:opacity-100'
              }`}
            >
              Có float → kết quả là float
            </div>
          </div>
        </div>
      </NotebookFrame>

      {/* Interactive Sample Pair Switcher — explicitly OUTSIDE GHI BÀI frame */}
      <div className="flex items-center justify-center gap-4 shrink-0 [.mobile-stage_&]:flex-wrap">
        <span className="text-[32px] [.mobile-stage_&]:text-[18px] font-bold text-slate-600 whitespace-nowrap">
          Thử cặp số:
        </span>
        {presets.map((p, idx) => {
          const active = idx === presetIdx;
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => setStep(idx)}
              className={`px-5 py-2 rounded-xl border-2 text-[32px] [.mobile-stage_&]:text-[18px] font-extrabold transition-colors whitespace-nowrap ${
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
    </motion.div>
  );
}
