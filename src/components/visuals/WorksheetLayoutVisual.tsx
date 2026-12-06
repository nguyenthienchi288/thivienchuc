import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  DECK_CONFIG,
  getSpringTransition,
  type WorksheetCenterItem
} from '../../config/deckConfig';

interface WorksheetLayoutVisualProps {
  slideTitle: string;
  faceLabel: string;
  sheetTitle: string;
  sgkRef: string;
  sideItems: string[];
  centerItems: WorksheetCenterItem[];
  activePhase: number;
  onSelectPhase: (phase: number) => void;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function FlowArrowSvg({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 54 28" className="w-11 h-7 shrink-0 [.mobile-stage_&]:hidden" aria-hidden="true">
      <line x1="2" y1="14" x2="38" y2="14" stroke={color} strokeWidth="5" strokeLinecap="round" />
      <polygon points="34,4 52,14 34,24" fill={color} />
    </svg>
  );
}

function ConvergeArrowSvg({ direction }: { direction: 'right' | 'left' }) {
  return (
    <svg viewBox="0 0 56 36" className="w-14 h-9" aria-hidden="true">
      {direction === 'right' ? (
        <>
          <line x1="4" y1="18" x2="36" y2="18" stroke="#1D4ED8" strokeWidth="6" strokeLinecap="round" />
          <polygon points="32,5 54,18 32,31" fill="#1D4ED8" />
        </>
      ) : (
        <>
          <line x1="52" y1="18" x2="20" y2="18" stroke="#1D4ED8" strokeWidth="6" strokeLinecap="round" />
          <polygon points="24,5 2,18 24,31" fill="#1D4ED8" />
        </>
      )}
    </svg>
  );
}

export function WorksheetLayoutVisual({
  slideTitle,
  faceLabel,
  sheetTitle,
  sgkRef,
  sideItems,
  centerItems,
  activePhase,
  onSelectPhase
}: WorksheetLayoutVisualProps) {
  const anim = DECK_CONFIG.enableVisualAnimations;
  const { totalSeconds, phase1Seconds, phase2Seconds } = DECK_CONFIG.worksheetGuides.phaseConfig;
  const switchThreshold = totalSeconds - phase1Seconds; // 180s (03:00 mark)

  // Completely self-contained inline countdown timer (independent of PresenterHud)
  const [remaining, setRemaining] = useState(totalSeconds);
  const [running, setRunning] = useState(false);

  const onSelectPhaseRef = useRef(onSelectPhase);
  onSelectPhaseRef.current = onSelectPhase;

  // Reset inline timer cleanly whenever switching between Slide 06 (Mặt 1) and Slide 16 (Mặt 2)
  useEffect(() => {
    setRunning(false);
    setRemaining(totalSeconds);
  }, [faceLabel, totalSeconds]);

  // Manage local 1-second interval and auto-switch Spotlight at 03:00 (180s remaining)
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        const nextVal = prev - 1;
        if (prev > switchThreshold && nextVal <= switchThreshold) {
          onSelectPhaseRef.current(1);
        }
        return nextVal;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, switchThreshold]);

  const elapsed = Math.max(0, Math.min(totalSeconds, totalSeconds - remaining));
  const phase1FillPct = Math.min(100, (elapsed / phase1Seconds) * 100);
  const phase2FillPct =
    elapsed <= phase1Seconds ? 0 : Math.min(100, ((elapsed - phase1Seconds) / phase2Seconds) * 100);

  const isTimeUp = remaining === 0;
  const isPhase2Timer = remaining <= switchThreshold && remaining > 0;

  const timerPhaseText = isTimeUp
    ? 'Hết giờ'
    : isPhase2Timer
      ? 'Cặp đôi 3p'
      : 'Cá nhân 1p';

  const timerBadgeCls = isTimeUp
    ? 'bg-amber-100 text-[#B45309] border border-amber-300'
    : isPhase2Timer
      ? 'bg-emerald-50 text-[#047857] border border-emerald-300'
      : 'bg-blue-50 text-[#1D4ED8] border border-blue-200';

  const timerDigitsCls = isTimeUp
    ? 'text-[#B45309]'
    : isPhase2Timer
      ? 'text-[#047857]'
      : 'text-[#1D4ED8]';

  const isSideSpotlight = activePhase === 0;
  const isCenterSpotlight = activePhase === 1;
  const isPeerPhase = activePhase >= 2;

  const phaseButtons = [
    { idx: 0, label: '1p Cá nhân' },
    { idx: 1, label: '3p Cặp đôi' },
    { idx: 2, label: '2p Chấm chéo' }
  ];

  return (
    <div className="flex-1 min-h-0 flex flex-col justify-between gap-3.5">
      {/* Row 1: Slide Title + Independent Compact Inline Countdown Bar */}
      <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200 [.mobile-stage_&]:flex-wrap">
        <h1 className="text-[48px] [.mobile-stage_&]:text-[26px] font-extrabold leading-[1.1] text-slate-900">
          {slideTitle}
        </h1>

        {DECK_CONFIG.showInlineWorksheetTimer && (
          <div className="h-[68px] [.mobile-stage_&]:h-auto bg-[#F8FAFC] border-2 border-[#CBD5E1] rounded-2xl px-4 py-1.5 flex items-center gap-3 shrink-0 [.mobile-stage_&]:flex-wrap [.mobile-stage_&]:w-full">
            <span
              data-testid="inline-timer-phase"
              className={`text-[24px] [.mobile-stage_&]:text-[18px] font-extrabold px-3.5 py-1 rounded-xl whitespace-nowrap leading-tight ${timerBadgeCls}`}
            >
              {timerPhaseText}
            </span>

            <span
              data-testid="inline-timer-digits"
              className={`font-mono text-[40px] [.mobile-stage_&]:text-[28px] font-extrabold tabular-nums leading-none min-w-[122px] text-center ${timerDigitsCls}`}
            >
              {formatTime(remaining)}
            </span>

            <button
              type="button"
              onClick={() => {
                if (!running && remaining === 0) {
                  setRemaining(totalSeconds);
                  onSelectPhase(0);
                }
                setRunning((r) => !r);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-[22px] [.mobile-stage_&]:text-[18px] font-extrabold whitespace-nowrap transition-colors ${
                running
                  ? 'bg-[#B45309] hover:bg-amber-600 text-white'
                  : 'bg-[#1D4ED8] hover:bg-blue-600 text-white'
              }`}
            >
              {running ? 'Tạm dừng' : 'Bắt đầu'}
            </button>

            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setRemaining(totalSeconds);
                onSelectPhase(0);
              }}
              className="px-3.5 py-1.5 rounded-xl text-[22px] [.mobile-stage_&]:text-[18px] font-bold bg-white border-2 border-slate-300 text-slate-700 hover:bg-slate-100 whitespace-nowrap transition-colors"
            >
              Đặt lại
            </button>
          </div>
        )}
      </div>

      {/* Row 2: Simulated A4 3-Column Worksheet Frame + 6px Progress Strip */}
      <div className="flex-1 min-h-0 flex flex-col bg-white border-2 border-slate-300 rounded-3xl shadow-sm overflow-hidden">
        {/* Sheet Header */}
        <div className="bg-slate-100 border-b-2 border-slate-200 px-7 py-2 flex items-center justify-between gap-3 [.mobile-stage_&]:flex-wrap">
          <div className="flex items-center gap-3.5 [.mobile-stage_&]:flex-wrap">
            <span className="px-4 py-0.5 rounded-xl bg-[#1D4ED8] text-white text-[30px] [.mobile-stage_&]:text-[18px] font-extrabold leading-tight">
              {faceLabel}
            </span>
            <span className="text-[30px] [.mobile-stage_&]:text-[18px] font-extrabold text-slate-900 leading-tight">
              {sheetTitle}
            </span>
          </div>

          <span className="text-[30px] [.mobile-stage_&]:text-[18px] font-extrabold text-[#1D4ED8] leading-tight whitespace-nowrap">
            {sgkRef}
          </span>
        </div>

        {/* 3 Columns with Phase Spotlight & Converging Arrows */}
        <div className="flex-1 min-h-0 relative grid grid-cols-[0.76fr_1.48fr_0.76fr] [.mobile-stage_&]:grid-cols-1 gap-4 p-4 bg-slate-50/70 items-stretch">
          {/* Left Column: NHÁP CÁ NHÂN 1 (1p) */}
          <div
            onClick={() => onSelectPhase(0)}
            className={`cursor-pointer rounded-2xl px-4 py-3 flex flex-col justify-between gap-2.5 transition-all duration-200 ${
              isSideSpotlight
                ? 'border-[3px] border-[#1D4ED8] bg-blue-50/70 opacity-100 shadow-sm'
                : isPeerPhase
                  ? 'border-2 border-emerald-600/50 bg-white opacity-95'
                  : 'border-2 border-dashed border-slate-300 bg-white opacity-75'
            }`}
          >
            <div className="text-center pb-1.5 border-b border-slate-200">
              <div
                className={`text-[28px] [.mobile-stage_&]:text-[18px] font-extrabold leading-tight ${
                  isSideSpotlight ? 'text-[#1D4ED8]' : 'text-slate-700'
                }`}
              >
                NHÁP CÁ NHÂN 1 (1p)
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-center gap-2">
              {sideItems.map((line) => (
                <div
                  key={line}
                  className="rounded-xl bg-white/90 border border-slate-200 px-3 py-2 text-[27px] [.mobile-stage_&]:text-[16px] font-mono font-bold text-slate-800 leading-tight whitespace-nowrap"
                >
                  {line}
                </div>
              ))}
            </div>
          </div>

          {/* Center Column: KẾT QUẢ THỐNG NHẤT CÙNG BÀN (3p) */}
          <div
            onClick={() => onSelectPhase(1)}
            className={`cursor-pointer rounded-2xl px-5 py-3 flex flex-col justify-between gap-2.5 transition-all duration-200 ${
              isCenterSpotlight
                ? 'border-[3px] border-[#1D4ED8] bg-[#EFF6FF] opacity-100 shadow-md'
                : isPeerPhase
                  ? 'border-[3px] border-[#047857] bg-emerald-50/40 opacity-100'
                  : 'border-2 border-slate-300 bg-white opacity-45'
            }`}
          >
            <div className="text-center pb-1.5 border-b border-blue-200/80">
              <div
                className={`text-[32px] [.mobile-stage_&]:text-[20px] font-extrabold leading-tight ${
                  isPeerPhase ? 'text-[#047857]' : 'text-[#1D4ED8]'
                }`}
              >
                KẾT QUẢ THỐNG NHẤT CÙNG BÀN (3p)
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-center gap-2.5">
              {centerItems.map((item) => (
                <div
                  key={item.lead}
                  className="rounded-xl bg-white border border-slate-200 px-5 py-2.5 flex flex-col gap-1 text-slate-900"
                >
                  <div className="text-[26px] [.mobile-stage_&]:text-[16px] font-extrabold text-[#1D4ED8] leading-none">
                    {item.lead}
                  </div>
                  <div className="flex flex-col gap-0.5">
                    {item.lines.map((ln) => (
                      <div
                        key={ln}
                        className={`text-[30px] [.mobile-stage_&]:text-[18px] leading-[1.22] whitespace-nowrap overflow-x-auto ${
                          item.mono ? 'font-mono font-bold' : 'font-bold'
                        }`}
                      >
                        {ln}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: NHÁP CÁ NHÂN 2 (1p) */}
          <div
            onClick={() => onSelectPhase(0)}
            className={`cursor-pointer rounded-2xl px-4 py-3 flex flex-col justify-between gap-2.5 transition-all duration-200 ${
              isSideSpotlight
                ? 'border-[3px] border-[#1D4ED8] bg-blue-50/70 opacity-100 shadow-sm'
                : isPeerPhase
                  ? 'border-2 border-emerald-600/50 bg-white opacity-95'
                  : 'border-2 border-dashed border-slate-300 bg-white opacity-75'
            }`}
          >
            <div className="text-center pb-1.5 border-b border-slate-200">
              <div
                className={`text-[28px] [.mobile-stage_&]:text-[18px] font-extrabold leading-tight ${
                  isSideSpotlight ? 'text-[#1D4ED8]' : 'text-slate-700'
                }`}
              >
                NHÁP CÁ NHÂN 2 (1p)
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-center gap-2">
              {sideItems.map((line) => (
                <div
                  key={line}
                  className="rounded-xl bg-white/90 border border-slate-200 px-3 py-2 text-[27px] [.mobile-stage_&]:text-[16px] font-mono font-bold text-slate-800 leading-tight whitespace-nowrap"
                >
                  {line}
                </div>
              ))}
            </div>
          </div>

          {/* Converging SVG Arrows during Pha 2 (3p Cặp đôi) */}
          {isCenterSpotlight && (
            <>
              <motion.div
                initial={anim ? { opacity: 0, x: -12 } : false}
                animate={{ opacity: 1, x: 0 }}
                transition={getSpringTransition()}
                className="absolute left-[calc(25.3%-24px)] top-1/2 -translate-y-1/2 z-10 pointer-events-none [.mobile-stage_&]:hidden"
              >
                <ConvergeArrowSvg direction="right" />
              </motion.div>

              <motion.div
                initial={anim ? { opacity: 0, x: 12 } : false}
                animate={{ opacity: 1, x: 0 }}
                transition={getSpringTransition()}
                className="absolute right-[calc(25.3%-24px)] top-1/2 -translate-y-1/2 z-10 pointer-events-none [.mobile-stage_&]:hidden"
              >
                <ConvergeArrowSvg direction="left" />
              </motion.div>
            </>
          )}
        </div>

        {/* Ultra-thin 6px Dual-Segment Progress Bar (1/4 Phase 1 + 3/4 Phase 2) */}
        <div
          className="w-full h-[6px] flex bg-slate-200 overflow-hidden shrink-0"
          aria-label="Tiến trình thời gian Phiếu học tập"
        >
          <div className="w-1/4 h-full bg-blue-100 border-r-2 border-white">
            <div
              className="h-full bg-[#1D4ED8] transition-all duration-300"
              style={{ width: `${phase1FillPct}%` }}
            />
          </div>
          <div className="w-3/4 h-full bg-emerald-100">
            <div
              className="h-full bg-[#047857] transition-all duration-300"
              style={{ width: `${phase2FillPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Row 3: Interactive 3-Phase Selector Pills */}
      <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] [.mobile-stage_&]:grid-cols-1 items-center gap-3 shrink-0">
        {phaseButtons.map((btn, i) => {
          const isActive = activePhase === btn.idx;
          const activeStyles =
            btn.idx === 2
              ? 'bg-[#047857] border-[#047857] text-white shadow-sm'
              : 'bg-[#1D4ED8] border-[#1D4ED8] text-white shadow-sm';
          const idleStyles =
            btn.idx === 0
              ? 'bg-slate-100 border-slate-300 text-slate-800 hover:border-[#1D4ED8]'
              : btn.idx === 1
                ? 'bg-blue-50 border-blue-300 text-[#1D4ED8] hover:border-[#1D4ED8]'
                : 'bg-emerald-50 border-emerald-300 text-[#047857] hover:border-[#047857]';

          return (
            <div key={btn.idx} className="contents">
              <button
                type="button"
                onClick={() => onSelectPhase(btn.idx)}
                className={`rounded-2xl border-2 px-5 py-2 text-center text-[36px] [.mobile-stage_&]:text-[20px] font-extrabold leading-tight transition-colors ${
                  isActive ? activeStyles : idleStyles
                }`}
              >
                {btn.label}
              </button>
              {i < 2 && <FlowArrowSvg color={i === 0 ? '#1D4ED8' : '#047857'} />}
            </div>
          );
        })}
      </div>

      {/* Row 4: Peer-Grading 3 Ultra-Short Criteria Pills */}
      {isPeerPhase && (
        <motion.div
          initial={anim ? { opacity: 0, y: 8 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={getSpringTransition()}
          className="grid grid-cols-3 [.mobile-stage_&]:grid-cols-1 gap-4 shrink-0"
        >
          {DECK_CONFIG.worksheetGuides.peerCriteria.map((c) => (
            <div
              key={c.num}
              className="rounded-2xl bg-emerald-50 border-2 border-[#047857]/70 px-5 py-2.5 text-[38px] [.mobile-stage_&]:text-[20px] font-extrabold leading-tight text-slate-900 flex items-center justify-center gap-2.5 whitespace-nowrap"
            >
              <span className="font-mono font-extrabold text-[#047857] shrink-0">{c.num}</span>
              <span>{c.text}</span>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
