import { LayoutGroup, motion } from 'framer-motion';
import { DECK_CONFIG, getSpringTransition } from '../../config/deckConfig';

interface MarbleTrayVisualProps {
  step: number;
  onSelectStep: (step: number) => void;
  onAdvance: () => void;
}

export function MarbleTrayVisual({ step, onSelectStep, onAdvance }: MarbleTrayVisualProps) {
  const anim = DECK_CONFIG.enableVisualAnimations;
  const grouped = step >= 1;
  const isIntDiv = step === 1;
  const isMod = step === 2;
  const isFloatDiv = step === 3;

  return (
    <LayoutGroup id="marbles-group">
      <div className="flex-1 min-h-0 flex flex-col justify-between gap-4">
        {/* 1-line problem context */}
        <p className="text-[24px] md:text-[46px] font-bold text-slate-800 text-center leading-tight">
          {DECK_CONFIG.marbleDivision.context}
        </p>

        {/* Visual Tray Stage */}
        <div
          onClick={onAdvance}
          className="cursor-pointer flex-1 min-h-0 bg-slate-50 border border-slate-300 rounded-3xl px-8 py-5 flex flex-col items-center justify-center gap-4"
        >
          {!grouped ? (
            <div className="flex flex-col items-center gap-6">
              <div className="flex flex-col items-center gap-5">
                {[0, 7].map((rowStart) => (
                  <div key={rowStart} className="flex items-center justify-center gap-4 md:gap-5 flex-wrap">
                    {Array.from({ length: 7 }, (_, j) => {
                      const id = rowStart + j;
                      return (
                        <motion.div
                          key={id}
                          layoutId={`marble-${id}`}
                          transition={getSpringTransition()}
                          className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-[#1D4ED8] border-2 border-blue-900 shadow-sm"
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="text-[26px] md:text-[46px] font-extrabold text-slate-800 leading-tight text-center">
                14 viên bi sẵn sàng chia vào các khay 4 chỗ
              </div>
            </div>
          ) : (
            <div className="w-full max-w-[1440px] flex flex-col items-center gap-3">
              {/* Fixed-height SVG Annotation Strip matching the 4-column grid below */}
              <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-8 min-h-[88px] items-end">
                {isIntDiv && (
                  <motion.div
                    initial={anim ? { opacity: 0, y: -6 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={getSpringTransition()}
                    className="col-span-2 md:col-span-3 flex flex-col items-center gap-1"
                  >
                    <span className="px-5 py-1 rounded-xl bg-blue-50 border-2 border-[#1D4ED8] text-[22px] md:text-[36px] font-extrabold text-[#1D4ED8] leading-tight">
                      3 khay đầy
                    </span>
                    <svg viewBox="0 0 600 28" className="w-full h-7" preserveAspectRatio="none" aria-hidden="true">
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
                    className="col-span-2 md:col-span-1 md:col-start-4 flex flex-col items-center gap-1"
                  >
                    <span className="px-5 py-1 rounded-xl bg-amber-100 border-2 border-[#B45309] text-[22px] md:text-[36px] font-extrabold text-[#B45309] leading-tight whitespace-nowrap">
                      Dư 2 viên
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
                    className="col-span-2 md:col-span-4 flex flex-col items-center gap-1.5"
                  >
                    <span className="px-6 py-1 rounded-xl bg-[#1D4ED8] text-white text-[22px] md:text-[36px] font-extrabold leading-tight">
                      3 khay + 0.5 khay = 3.5 khay
                    </span>
                    <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-8 items-center">
                      <div className="col-span-2 md:col-span-3 flex flex-col items-center">
                        <span className="text-[20px] md:text-[32px] font-extrabold text-[#1D4ED8] leading-none">
                          3 khay
                        </span>
                      </div>
                      <div className="col-span-2 md:col-span-1 flex flex-col items-center">
                        <span className="text-[20px] md:text-[32px] font-extrabold text-[#1D4ED8] leading-none whitespace-nowrap">
                          0.5 khay (2/4)
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* 4 Equal-Size 2x2 Trays */}
              <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-8 items-start">
                {[0, 1, 2].map((trayIdx) => {
                  const fullActive = isIntDiv || isFloatDiv;
                  return (
                    <div
                      key={trayIdx}
                      className={`flex flex-col items-center gap-2.5 transition-opacity duration-200 ${
                        isMod ? 'opacity-40' : 'opacity-100'
                      }`}
                    >
                      <div
                        className={`rounded-3xl p-4 border-4 bg-blue-50 grid grid-cols-2 gap-4 transition-shadow ${
                          fullActive
                            ? 'border-[#1D4ED8] shadow-sm'
                            : 'border-[#1D4ED8]/70'
                        }`}
                      >
                        {[0, 1, 2, 3].map((slot) => {
                          const id = trayIdx * 4 + slot;
                          return (
                            <motion.div
                              key={id}
                              layoutId={`marble-${id}`}
                              transition={getSpringTransition()}
                              className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-[#1D4ED8] border-2 border-blue-900 shadow-sm"
                            />
                          );
                        })}
                      </div>
                      <span className="text-[24px] md:text-[38px] font-extrabold text-[#1D4ED8] leading-none">
                        Khay {trayIdx + 1}
                      </span>
                    </div>
                  );
                })}

                {/* Tray 4: Identical 2x2 size (2 amber marbles + 2 empty dashed slots) */}
                <div
                  className={`flex flex-col items-center gap-2.5 transition-opacity duration-200 ${
                    isIntDiv ? 'opacity-70' : 'opacity-100'
                  }`}
                >
                  <div
                    className={`rounded-3xl p-4 border-4 grid grid-cols-2 gap-4 transition-colors ${
                      isMod
                        ? 'border-[#B45309] bg-amber-50/75 shadow-sm'
                        : isFloatDiv
                          ? 'border-[#1D4ED8] bg-white shadow-sm'
                          : 'border-dashed border-slate-400 bg-white'
                    }`}
                  >
                    {/* Top row: 2 filled slots (half tray = 2/4 = 0.5) */}
                    <div
                      className={`col-span-2 grid grid-cols-2 gap-4 rounded-2xl p-1.5 -m-1.5 transition-colors ${
                        isMod
                          ? 'bg-amber-100/90 ring-2 ring-[#B45309]'
                          : isFloatDiv
                            ? 'bg-blue-100/90 ring-2 ring-[#1D4ED8]'
                            : ''
                      }`}
                    >
                      {[12, 13].map((id) => (
                        <motion.div
                          key={id}
                          layoutId={`marble-${id}`}
                          transition={getSpringTransition()}
                          className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-[#B45309] border-2 border-amber-900 shadow-sm"
                        />
                      ))}
                    </div>

                    {/* Bottom row: 2 identical empty dashed slots */}
                    {[0, 1].map((emptyIdx) => (
                      <div
                        key={emptyIdx}
                        aria-hidden="true"
                        className="w-14 h-14 md:w-16 md:h-16 rounded-full border-[3px] border-dashed border-slate-400 bg-white/80"
                      />
                    ))}
                  </div>

                  <div className="flex flex-col items-center gap-1">
                    <span
                      className={`text-[24px] md:text-[38px] font-extrabold leading-none ${
                        isMod ? 'text-[#B45309]' : isFloatDiv ? 'text-[#1D4ED8]' : 'text-slate-700'
                      }`}
                    >
                      Khay 4
                    </span>
                    <span className="text-[18px] md:text-[30px] font-bold text-slate-600 leading-none">
                      Trống 2 chỗ
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom 3 Interactive Formula Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center shrink-0">
          {DECK_CONFIG.marbleDivision.cards.map((card) => {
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
                      : 'opacity-35 hover:opacity-75'
                }`}
              >
                <span className="font-mono text-[28px] md:text-[52px] font-extrabold leading-tight">
                  {card.expr}
                </span>
                <span
                  className={`text-[18px] md:text-[34px] font-bold leading-tight mt-1 ${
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
