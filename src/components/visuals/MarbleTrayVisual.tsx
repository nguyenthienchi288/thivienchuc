import { useState } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import { DECK_CONFIG, getSpringTransition } from '../../config/deckConfig';

interface MarbleTrayVisualProps {
  step: number;
  onSelectStep: (step: number) => void;
  onAdvance: () => void;
}

export function MarbleTrayVisual({ step, onSelectStep, onAdvance }: MarbleTrayVisualProps) {
  const anim = DECK_CONFIG.enableVisualAnimations;
  const presets = DECK_CONFIG.marbleDivision.presets;
  const [presetIdx, setPresetIdx] = useState(0);
  const preset = presets[presetIdx];

  const grouped = step >= 1;
  const isIntDiv = step === 1;
  const isMod = step === 2;
  const isFloatDiv = step === 3;

  const fullTrays = Math.floor(preset.total / preset.cap);
  const rem = preset.total % preset.cap;
  const emptyInLast = preset.cap - rem;
  const totalTrays = fullTrays + (rem > 0 ? 1 : 0);

  const traysGridCols =
    totalTrays === 3
      ? 'grid-cols-3 [.mobile-stage_&]:grid-cols-1'
      : 'grid-cols-4 [.mobile-stage_&]:grid-cols-2';
  const fullSpanCls =
    fullTrays === 2
      ? 'col-span-2 [.mobile-stage_&]:col-span-2'
      : 'col-span-3 [.mobile-stage_&]:col-span-2';
  const remStartCls =
    totalTrays === 3
      ? 'col-start-3 [.mobile-stage_&]:col-start-1'
      : 'col-start-4 [.mobile-stage_&]:col-start-1 [.mobile-stage_&]:col-span-2';
  const fullSpanSumCls =
    totalTrays === 3
      ? 'col-span-2 [.mobile-stage_&]:col-span-1'
      : 'col-span-3 [.mobile-stage_&]:col-span-1';
  const remSpanSumCls = 'col-span-1';

  const row1Count = Math.ceil(preset.total / 2);

  const dynamicCards = [
    {
      stepIndex: 1,
      expr: `${preset.total} // ${preset.cap} = ${fullTrays}`,
      caption: 'Thương nguyên (số khay đầy)',
      tone: 'blue' as const
    },
    {
      stepIndex: 2,
      expr: `${preset.total} % ${preset.cap} = ${rem}`,
      caption: 'Số dư (số bi lẻ)',
      tone: 'amber' as const
    },
    {
      stepIndex: 3,
      expr: `${preset.total} / ${preset.cap} = ${preset.floatStr}`,
      caption: 'Chia thực (tổng số khay)',
      tone: 'blue' as const
    }
  ];

  return (
    <LayoutGroup id={`marbles-group-${preset.key}`}>
      <div className="flex-1 min-h-0 flex flex-col justify-between gap-4">
        {/* Top Row: Context + Quick Preset Switchers */}
        <div className="flex items-center justify-between gap-4 [.mobile-stage_&]:flex-wrap">
          <p className="text-[42px] [.mobile-stage_&]:text-[22px] font-bold text-slate-800 leading-tight">
            Chia {preset.total} viên bi vào khay {preset.cap} chỗ
          </p>

          <div className="flex items-center gap-2.5 [.mobile-stage_&]:flex-wrap">
            {presets.map((p, idx) => {
              const active = idx === presetIdx;
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => {
                    setPresetIdx(idx);
                    if (step === 0) onSelectStep(1);
                  }}
                  className={`px-5 py-1.5 rounded-xl border-2 font-mono text-[32px] [.mobile-stage_&]:text-[20px] font-extrabold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white shadow-sm'
                      : 'bg-slate-50 border-slate-300 text-slate-800 hover:border-[#1D4ED8]'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual Tray Stage */}
        <div
          onClick={onAdvance}
          className="cursor-pointer flex-1 min-h-0 bg-slate-50 border border-slate-300 rounded-3xl px-8 py-4 [.mobile-stage_&]:px-4 flex flex-col items-center justify-center gap-3"
        >
          {!grouped ? (
            <div className="flex flex-col items-center gap-6">
              <div className="flex flex-col items-center gap-5">
                {[
                  Array.from({ length: row1Count }, (_, j) => j),
                  Array.from({ length: preset.total - row1Count }, (_, j) => row1Count + j)
                ].map((ids, rIdx) => (
                  <div key={rIdx} className="flex items-center justify-center gap-5 [.mobile-stage_&]:gap-3 flex-wrap">
                    {ids.map((id) => (
                      <motion.div
                        key={`${preset.key}-${id}`}
                        layoutId={`marble-${preset.key}-${id}`}
                        transition={getSpringTransition()}
                        className="w-16 h-16 [.mobile-stage_&]:w-11 [.mobile-stage_&]:h-11 rounded-full bg-[#1D4ED8] border-2 border-blue-900 shadow-sm"
                      />
                    ))}
                  </div>
                ))}
              </div>
              <div className="text-[44px] [.mobile-stage_&]:text-[22px] font-extrabold text-slate-800 leading-tight text-center">
                {preset.total} viên bi sẵn sàng chia vào khay {preset.cap} chỗ
              </div>
            </div>
          ) : (
            <div className="w-full max-w-[1640px] flex flex-col items-center gap-3">
              {/* Fixed-height Top SVG Annotation Strip */}
              <div className={`w-full grid ${traysGridCols} gap-6 [.mobile-stage_&]:gap-4 min-h-[84px] items-end`}>
                {isIntDiv && (
                  <motion.div
                    initial={anim ? { opacity: 0, y: -6 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={getSpringTransition()}
                    className={`${fullSpanCls} flex flex-col items-center gap-1`}
                  >
                    <span className="px-5 py-1 rounded-xl bg-blue-50 border-2 border-[#1D4ED8] text-[36px] [.mobile-stage_&]:text-[20px] font-extrabold text-[#1D4ED8] leading-tight">
                      {fullTrays} khay đầy
                    </span>
                    <svg viewBox="0 0 600 28" className="w-full h-7 [.mobile-stage_&]:hidden" preserveAspectRatio="none" aria-hidden="true">
                      <path
                        d="M 18 26 C 18 12, 34 12, 60 12 L 285 12 C 295 12, 300 4, 300 2 C 300 4, 305 12, 315 12 L 540 12 C 566 12, 582 12, 582 26"
                        fill="none"
                        stroke="#1D4ED8"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                    </svg>
                  </motion.div>
                )}

                {isMod && (
                  <motion.div
                    initial={anim ? { opacity: 0, y: -6 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={getSpringTransition()}
                    className={`${remStartCls} flex flex-col items-center gap-1`}
                  >
                    <span className="px-5 py-1 rounded-xl bg-amber-100 border-2 border-[#B45309] text-[36px] [.mobile-stage_&]:text-[20px] font-extrabold text-[#B45309] leading-tight whitespace-nowrap">
                      Dư {rem} viên
                    </span>
                    <svg viewBox="0 0 40 28" className="w-8 h-7" aria-hidden="true">
                      <line x1="20" y1="2" x2="20" y2="18" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
                      <polygon points="10,16 20,27 30,16" fill="#B45309" />
                    </svg>
                  </motion.div>
                )}

                {isFloatDiv && (
                  <motion.div
                    initial={anim ? { opacity: 0, y: -6 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={getSpringTransition()}
                    className="col-span-full flex flex-col items-center gap-1.5"
                  >
                    <span className="px-6 py-1 rounded-xl bg-[#1D4ED8] text-white text-[36px] [.mobile-stage_&]:text-[20px] font-extrabold leading-tight">
                      {fullTrays} + {preset.halfText} = {preset.floatStr} khay
                    </span>
                    <div className={`w-full grid ${traysGridCols} gap-8 [.mobile-stage_&]:gap-4 items-center`}>
                      <div className={`${fullSpanSumCls} flex justify-center`}>
                        <span className="text-[32px] [.mobile-stage_&]:text-[18px] font-extrabold text-[#1D4ED8] leading-none">
                          {fullTrays} khay đầy
                        </span>
                      </div>
                      <div className={`${remSpanSumCls} flex justify-center`}>
                        <span className="text-[32px] [.mobile-stage_&]:text-[18px] font-extrabold text-[#1D4ED8] leading-none whitespace-nowrap">
                          {preset.fracLabel} khay
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Equal-Size Trays */}
              <div className={`w-full grid ${traysGridCols} gap-6 [.mobile-stage_&]:gap-4 items-start`}>
                {Array.from({ length: fullTrays }, (_, trayIdx) => {
                  const fullActive = isIntDiv || isFloatDiv;
                  return (
                    <div
                      key={trayIdx}
                      className={`flex flex-col items-center gap-2.5 transition-opacity duration-200 ${
                        isMod ? 'opacity-35' : 'opacity-100'
                      }`}
                    >
                      <div
                        className={`rounded-3xl p-4 [.mobile-stage_&]:p-3 border-4 bg-blue-50 grid ${
                          preset.cap === 4 ? 'grid-cols-2' : 'grid-cols-3'
                        } gap-4 [.mobile-stage_&]:gap-2.5 transition-shadow ${
                          fullActive ? 'border-[#1D4ED8] shadow-sm' : 'border-[#1D4ED8]/70'
                        }`}
                      >
                        {Array.from({ length: preset.cap }, (_, slot) => {
                          const id = trayIdx * preset.cap + slot;
                          return (
                            <motion.div
                              key={`${preset.key}-${id}`}
                              layoutId={`marble-${preset.key}-${id}`}
                              transition={getSpringTransition()}
                              className="w-16 h-16 [.mobile-stage_&]:w-11 [.mobile-stage_&]:h-11 rounded-full bg-[#1D4ED8] border-2 border-blue-900 shadow-sm"
                            />
                          );
                        })}
                      </div>
                      <span className="text-[34px] [.mobile-stage_&]:text-[18px] font-extrabold text-[#1D4ED8] leading-none whitespace-nowrap text-center">
                        Khay {trayIdx + 1}
                      </span>
                    </div>
                  );
                })}

                {/* Partial Last Tray: identical slot size with amber marbles + empty dashed slots */}
                {rem > 0 && (
                  <div
                    className={`flex flex-col items-center gap-2.5 transition-opacity duration-200 ${
                      isIntDiv ? 'opacity-35' : 'opacity-100'
                    }`}
                  >
                    <div
                      className={`rounded-3xl p-4 [.mobile-stage_&]:p-3 border-4 grid ${
                        preset.cap === 4 ? 'grid-cols-2' : 'grid-cols-3'
                      } gap-4 [.mobile-stage_&]:gap-2.5 transition-colors ${
                        isMod
                          ? 'border-[#B45309] bg-amber-50/80 shadow-sm'
                          : isFloatDiv
                            ? 'border-[#1D4ED8] bg-white shadow-sm'
                            : 'border-dashed border-slate-400 bg-white'
                      }`}
                    >
                      {Array.from({ length: rem }, (_, j) => {
                        const id = fullTrays * preset.cap + j;
                        return (
                          <div
                            key={`${preset.key}-${id}`}
                            className={`rounded-full p-1 -m-1 transition-colors ${
                              isMod
                                ? 'bg-amber-200/80 ring-2 ring-[#B45309]'
                                : isFloatDiv
                                  ? 'bg-blue-100 ring-2 ring-[#1D4ED8]'
                                  : ''
                            }`}
                          >
                            <motion.div
                              layoutId={`marble-${preset.key}-${id}`}
                              transition={getSpringTransition()}
                              className="w-16 h-16 [.mobile-stage_&]:w-11 [.mobile-stage_&]:h-11 rounded-full bg-[#B45309] border-2 border-amber-900 shadow-sm"
                            />
                          </div>
                        );
                      })}

                      {Array.from({ length: emptyInLast }, (_, emptyIdx) => (
                        <div
                          key={emptyIdx}
                          aria-hidden="true"
                          className="w-16 h-16 [.mobile-stage_&]:w-11 [.mobile-stage_&]:h-11 rounded-full border-[3px] border-dashed border-slate-400 bg-white/80"
                        />
                      ))}
                    </div>

                    <div className="flex flex-col items-center gap-1 overflow-visible">
                      <span
                        className={`text-[34px] [.mobile-stage_&]:text-[18px] font-extrabold leading-none whitespace-nowrap text-center ${
                          isMod ? 'text-[#B45309]' : isFloatDiv ? 'text-[#1D4ED8]' : 'text-slate-700'
                        }`}
                      >
                        Khay {totalTrays} ({preset.fracLabel})
                      </span>
                      <span className="text-[28px] [.mobile-stage_&]:text-[16px] font-bold text-slate-600 leading-none whitespace-nowrap text-center">
                        Trống {emptyInLast} chỗ
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Bottom 3 Interactive Formula Cards */}
        <div className="grid grid-cols-3 [.mobile-stage_&]:grid-cols-1 gap-6 [.mobile-stage_&]:gap-3 text-center shrink-0">
          {dynamicCards.map((card) => {
            const active = step === card.stepIndex;
            const revealed = step >= card.stepIndex;
            const isAmber = card.tone === 'amber';

            return (
              <button
                key={card.expr}
                type="button"
                onClick={() => onSelectStep(card.stepIndex)}
                className={`rounded-2xl border-2 border-l-8 py-3 px-5 flex flex-col items-center justify-center transition-all ${
                  isAmber
                    ? 'bg-amber-50 border-amber-300 border-l-[#B45309] text-[#B45309]'
                    : 'bg-blue-50 border-blue-200 border-l-[#1D4ED8] text-slate-900'
                } ${
                  active
                    ? isAmber
                      ? 'ring-4 ring-[#B45309]/40 opacity-100 shadow-md'
                      : 'ring-4 ring-[#1D4ED8]/40 opacity-100 shadow-md'
                    : revealed
                      ? 'opacity-85'
                      : 'opacity-40 hover:opacity-80'
                }`}
              >
                <span className="font-mono text-[52px] [.mobile-stage_&]:text-[26px] font-extrabold leading-tight">
                  {card.expr}
                </span>
                <span
                  className={`text-[34px] [.mobile-stage_&]:text-[18px] font-bold leading-tight mt-1 ${
                    isAmber ? 'text-[#B45309]' : 'text-[#1D4ED8]'
                  }`}
                >
                  {card.caption}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </LayoutGroup>
  );
}
