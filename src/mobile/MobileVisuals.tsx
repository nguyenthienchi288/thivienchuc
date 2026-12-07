import { useState, type ReactNode } from 'react';
import {
  DECK_CONFIG,
  type ConveyorModeItem,
  type WorksheetGuideConfig
} from '../config/deckConfig';
import { validateIdentifier } from '../engine/identifierValidator';
import { formatMobileTime, MOBILE_LABELS } from './mobileConfig';

export function MobileNotebookCard({
  visible,
  children,
  label = MOBILE_LABELS.notebookBadge,
  compact = false
}: {
  visible: boolean;
  children: ReactNode;
  label?: string;
  compact?: boolean;
}) {
  if (!visible) {
    return <div>{children}</div>;
  }

  return (
    <div
      className={`relative bg-[#FFFBEB] border-2 border-dashed border-[#B45309] rounded-2xl ${
        compact ? 'px-4 py-3 mt-1' : 'px-4 pt-6 pb-4 mt-3'
      }`}
    >
      <span
        className={`${
          compact ? 'inline-block mb-1.5' : 'absolute -top-3.5 left-3.5'
        } bg-[#B45309] text-white font-extrabold uppercase tracking-wider text-[12px] px-2.5 py-0.5 rounded-md`}
      >
        {label}
      </span>
      {children}
    </div>
  );
}

export function MobileCoverGraphic() {
  return (
    <div className="w-full rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1 rounded-xl border-2 border-[#1D4ED8] bg-white p-3 text-center">
          <div className="font-mono text-[13px] font-extrabold text-[#1D4ED8] mb-1">pi</div>
          <div className="font-mono text-[18px] font-extrabold text-[#0F172A]">3.14159</div>
        </div>
        <div className="flex-1 rounded-xl border-2 border-[#047857] bg-white p-3 text-center">
          <div className="font-mono text-[13px] font-extrabold text-[#047857] mb-1">r</div>
          <div className="font-mono text-[18px] font-extrabold text-[#0F172A]">12</div>
        </div>
      </div>
      <div className="rounded-xl bg-[#1D4ED8] text-white px-4 py-2.5 font-mono text-[14px] font-bold text-center">
        chu_vi = 2 * pi * r
      </div>
    </div>
  );
}

export function MobileCircleCodeCompare({
  piText,
  radius,
  isChanged,
  onToggle
}: {
  piText: string;
  radius: number;
  isChanged: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-xl bg-[#F1F5F9] border border-slate-200 px-3.5 py-2.5 text-[14px] font-bold text-slate-800 text-center">
        <span className="text-[#1D4ED8] font-extrabold">Công thức:</span> Chu vi = 2 × π × r | Diện tích = π × r × r
      </div>

      {/* Direct literals card */}
      <div className="rounded-2xl border-2 border-slate-300 bg-white p-4 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[14px] font-extrabold text-slate-700 uppercase">Cách 1: Viết số trực tiếp</span>
          <span className="text-[12px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">Khó sửa</span>
        </div>
        <div className="font-mono text-[14px] font-bold bg-slate-50 rounded-xl p-3 text-slate-800 space-y-1.5 overflow-x-auto">
          <div>
            2 * <span className="text-[#B45309] font-extrabold">{piText}</span> *{' '}
            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-[#B45309] font-extrabold">{radius}</span>
          </div>
          <div>
            <span className="text-[#B45309] font-extrabold">{piText}</span> *{' '}
            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-[#B45309] font-extrabold">{radius}</span> *{' '}
            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-[#B45309] font-extrabold">{radius}</span>
          </div>
        </div>
      </div>

      {/* Variable card */}
      <div className="rounded-2xl border-2 border-[#1D4ED8] bg-blue-50/50 p-4 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[14px] font-extrabold text-[#1D4ED8] uppercase">Cách 2: Dùng biến pi, r</span>
          <span className="text-[12px] font-bold px-2 py-0.5 rounded bg-[#047857] text-white">Sửa 1 dòng</span>
        </div>
        <div className="font-mono text-[14px] font-bold bg-white border border-blue-200 rounded-xl p-3 text-slate-900 space-y-1.5 overflow-x-auto">
          <div>pi = {piText}</div>
          <div className="px-2 py-1 rounded-lg bg-blue-100 text-[#1D4ED8] font-extrabold inline-block">
            r = {radius}
          </div>
          <div>chu_vi = 2 * pi * r</div>
          <div>dien_tich = pi * r * r</div>
        </div>
      </div>

      <button
        type="button"
        onClick={onToggle}
        className="w-full min-h-[46px] rounded-xl bg-[#1D4ED8] active:bg-blue-800 text-white text-[16px] font-extrabold"
      >
        {isChanged ? 'Quay lại r = 5' : 'Đổi sang r = 12'}
      </button>
    </div>
  );
}

export function MobileCircleDiagram({
  radius,
  pi,
  isChanged,
  onToggle
}: {
  radius: number;
  pi: number;
  isChanged: boolean;
  onToggle: () => void;
}) {
  const circumference = (2 * pi * radius).toFixed(2);
  const area = (pi * radius * radius).toFixed(2);
  const svgR = isChanged ? 66 : 44;

  return (
    <button
      type="button"
      onClick={onToggle}
      className="w-full text-left rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 flex flex-col items-center gap-3 active:border-[#1D4ED8]"
    >
      <svg viewBox="0 0 180 160" className="w-40 h-36" aria-hidden="true">
        <circle
          cx="90"
          cy="80"
          r={svgR}
          fill="#DBEAFE"
          stroke="#1D4ED8"
          strokeWidth="3.5"
        />
        <line x1="90" y1="80" x2={90 + svgR} y2="80" stroke="#B45309" strokeWidth="3.5" />
        <circle cx="90" cy="80" r="4" fill="#0F172A" />
        <text
          x={90 + svgR / 2}
          y="71"
          textAnchor="middle"
          fill="#B45309"
          fontSize="14"
          fontWeight="800"
          fontFamily="JetBrains Mono, monospace"
        >
          r = {radius}
        </text>
      </svg>

      <div className="w-full grid grid-cols-2 gap-2.5 font-mono text-[14px] font-bold">
        <div className="rounded-xl bg-white border border-slate-200 p-2.5 text-center">
          <div className="text-[11px] font-sans text-slate-500 uppercase font-bold">Chu vi</div>
          <div className="text-[#1D4ED8] font-extrabold text-[16px]">{circumference}</div>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-2.5 text-center">
          <div className="text-[11px] font-sans text-slate-500 uppercase font-bold">Diện tích</div>
          <div className="text-[#047857] font-extrabold text-[16px]">{area}</div>
        </div>
      </div>

      <span className="text-[13px] font-bold text-[#1D4ED8]">
        Chạm để đổi bán kính ({isChanged ? 'về r = 5' : 'sang r = 12'})
      </span>
    </button>
  );
}

export function MobileWorksheetTabs({
  config,
  step,
  setStep,
  startTimer,
  timerRemaining,
  timerRunning,
  toggleTimer,
  resetTimer
}: {
  config: WorksheetGuideConfig;
  step: number;
  setStep: (s: number) => void;
  startTimer: (seconds?: number, label?: string) => void;
  timerRemaining: number;
  timerRunning: boolean;
  toggleTimer: () => void;
  resetTimer: () => void;
}) {
  const [tab, setTab] = useState<'overview' | 'questions' | 'steps'>('questions');
  const phaseCfg = DECK_CONFIG.worksheetGuides.phaseConfig;
  const activePhase = Math.min(2, step);

  return (
    <div className="flex flex-col gap-3">
      {/* Inline 04:00 Timer Strip */}
      <div className="rounded-2xl bg-slate-900 text-white p-3.5 flex items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
            {config.faceLabel} · {config.sgkRef}
          </div>
          <div className="font-mono text-[26px] font-extrabold tabular-nums leading-tight">
            {formatMobileTime(timerRemaining)}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (!timerRunning && timerRemaining === phaseCfg.totalSeconds) {
                startTimer(phaseCfg.totalSeconds, 'Cá nhân (1p)');
              } else {
                toggleTimer();
              }
            }}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#1D4ED8] text-white text-[14px] font-extrabold"
          >
            {timerRunning ? 'Tạm dừng' : 'Chạy 04:00'}
          </button>
          <button
            type="button"
            onClick={resetTimer}
            className="min-h-[44px] px-3 rounded-xl bg-slate-700 text-slate-100 text-[14px] font-bold"
          >
            Đặt lại
          </button>
        </div>
      </div>

      {/* Tab Selector */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { id: 'overview' as const, label: 'Mục tiêu' },
          { id: 'questions' as const, label: 'Nội dung' },
          { id: 'steps' as const, label: 'Quy trình' }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-[44px] rounded-xl border text-[14px] font-extrabold ${
              tab === t.id
                ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                : 'bg-white border-slate-300 text-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5">
          <div className="text-[14px] font-extrabold text-[#1D4ED8]">{config.sheetTitle}</div>
          <div className="space-y-2">
            {config.sideItems.map((item) => (
              <div
                key={item}
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[15px] font-bold text-slate-800"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'questions' && (
        <div className="space-y-2.5">
          {config.centerItems.map((item) => (
            <div
              key={item.lead}
              className="rounded-2xl bg-white border border-slate-200 border-l-4 border-l-[#1D4ED8] p-3.5 space-y-1.5"
            >
              <div className="text-[15px] font-extrabold text-[#1D4ED8]">{item.lead}</div>
              {item.lines.map((line) => (
                <div
                  key={line}
                  className={`${
                    item.mono ? 'font-mono text-[14px]' : 'text-[15px]'
                  } font-bold text-slate-900 break-words`}
                >
                  {line}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {tab === 'steps' && (
        <div className="space-y-2.5">
          {DECK_CONFIG.worksheetGuides.peerCriteria.map((c, idx) => {
            const active = activePhase === idx;
            return (
              <button
                key={c.num}
                type="button"
                onClick={() => setStep(idx)}
                className={`w-full min-h-[48px] text-left rounded-2xl border-2 px-4 py-3 flex items-center gap-3 ${
                  active
                    ? 'bg-blue-50 border-[#1D4ED8] text-[#1D4ED8]'
                    : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                <span className="font-mono text-[18px] font-extrabold">{c.num}</span>
                <span className="text-[16px] font-bold">{c.text}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function MobileRamLockerVisual({
  step,
  setStep
}: {
  step: number;
  setStep: (s: number) => void;
}) {
  const idx = Math.min(DECK_CONFIG.ramDemos.length - 1, step);
  const demo = DECK_CONFIG.ramDemos[idx];
  const badgeColor =
    demo.typeKey === 'int'
      ? 'bg-[#1D4ED8] text-white'
      : demo.typeKey === 'float'
        ? 'bg-[#047857] text-white'
        : 'bg-[#B45309] text-white';

  return (
    <div className="flex flex-col gap-3">
      {/* Code statement */}
      <div className="rounded-2xl bg-slate-50 border-2 border-slate-300 border-l-[6px] border-l-[#1D4ED8] px-4 py-4 text-center">
        <span className="font-mono text-[28px] font-extrabold text-[#0F172A]">
          n = {demo.code}
        </span>
      </div>

      <div className="flex justify-center">
        <span className="text-[13px] font-extrabold text-[#1D4ED8] uppercase tracking-wide">
          Lưu vào ô nhớ RAM
        </span>
      </div>

      {/* RAM Box */}
      <div className="rounded-2xl border-2 border-[#1D4ED8] bg-white overflow-hidden">
        <div className="bg-[#1D4ED8] text-white px-4 py-2 flex items-center justify-between">
          <span className="font-mono text-[18px] font-extrabold">Biến: n</span>
          <span className={`px-2.5 py-0.5 rounded-lg font-mono text-[13px] font-extrabold ${badgeColor}`}>
            {demo.typeKey}
          </span>
        </div>
        <div className="p-5 text-center space-y-2">
          <div className="font-mono text-[32px] font-extrabold text-[#0F172A] break-words">
            {demo.code}
          </div>
          <div className="text-[15px] font-bold text-slate-600">{demo.typeLabel}</div>
        </div>
      </div>

      {/* Quick switchers */}
      <div className="grid grid-cols-3 gap-2">
        {DECK_CONFIG.ramDemos.map((d, i) => (
          <button
            key={d.code}
            type="button"
            onClick={() => setStep(i)}
            className={`min-h-[44px] rounded-xl border-2 font-mono text-[14px] font-extrabold ${
              i === idx
                ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                : 'bg-white border-slate-300 text-slate-800'
            }`}
          >
            {d.code}
          </button>
        ))}
      </div>
    </div>
  );
}

export function MobileAssignmentVerticalVisual({
  variant,
  mode,
  applied,
  updateStage = 0,
  onAdvance
}: {
  variant: 'chain' | 'expr' | 'parallel' | 'update';
  mode: ConveyorModeItem;
  applied: boolean;
  updateStage?: 0 | 1 | 2;
  onAdvance: () => void;
}) {
  const showAfter = variant === 'update' ? updateStage >= 2 : applied;

  return (
    <div className="flex flex-col gap-3">
      {/* Code Pill */}
      <div className="rounded-2xl bg-slate-50 border-2 border-slate-300 border-l-[6px] border-l-[#1D4ED8] px-4 py-3 text-center overflow-x-auto">
        <span className="font-mono text-[24px] font-extrabold text-[#0F172A] whitespace-nowrap">
          {mode.code}
        </span>
      </div>

      {/* Top-to-bottom Flow Card */}
      <button
        type="button"
        onClick={onAdvance}
        className="w-full text-left rounded-2xl bg-white border border-slate-300 p-4 flex flex-col gap-3 active:border-[#1D4ED8]"
      >
        {/* Step 1: RHS */}
        <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-center">
          <div className="text-[12px] font-extrabold uppercase text-[#1D4ED8]">
            Bước 1: Tính Vế phải trước
          </div>
          <div className="font-mono text-[20px] font-extrabold text-[#0F172A] mt-0.5">
            {mode.rhs}
          </div>
        </div>

        <div className="flex justify-center">
          <svg viewBox="0 0 28 24" className="w-6 h-5" aria-hidden="true">
            <line x1="14" y1="2" x2="14" y2="16" stroke="#1D4ED8" strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="7,14 14,23 21,14" fill="#1D4ED8" />
          </svg>
        </div>

        {/* Step 2: LHS Variables */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
          <div className="text-[12px] font-extrabold uppercase text-slate-600 text-center mb-2">
            Bước 2: Gán vào biến Vế trái
          </div>
          <div className="grid grid-cols-1 gap-2">
            {mode.vars.map((v) => (
              <div
                key={v.name}
                className="rounded-xl bg-white border-2 border-slate-200 px-3.5 py-2.5 flex items-center justify-between font-mono text-[18px] font-extrabold"
              >
                <span className="text-[#1D4ED8]">{v.name}</span>
                <div className="flex items-center gap-2">
                  <span className={showAfter && v.before !== v.after ? 'line-through text-slate-400 text-[15px]' : 'text-slate-700'}>
                    {v.before}
                  </span>
                  {showAfter && (
                    <>
                      <span className="text-slate-400">-&gt;</span>
                      <span className="text-[#047857]">{v.after}</span>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-[14px] font-bold text-slate-700 text-center">{mode.note}</div>
      </button>
    </div>
  );
}

export function MobileIdentifierScanner({
  value,
  compact = false,
  revealStatus = true
}: {
  value: string;
  compact?: boolean;
  revealStatus?: boolean;
}) {
  const result = validateIdentifier(value);
  const chars = Array.from(value || '');

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {chars.length === 0 ? (
          <span className="font-mono text-[14px] text-slate-400 italic">(trống)</span>
        ) : (
          chars.map((ch, idx) => {
            const isBadStart = idx === 0 && /[0-9]/.test(ch);
            const isBadChar = !/[A-Za-z0-9_]/.test(ch);
            const bad = revealStatus && (isBadStart || isBadChar);
            return (
              <span
                key={`${ch}-${idx}`}
                className={`min-w-[28px] px-1.5 py-1 rounded-lg border font-mono text-[17px] font-extrabold text-center ${
                  bad
                    ? 'bg-red-50 border-[#B91C1C] text-[#B91C1C]'
                    : 'bg-white border-slate-300 text-[#0F172A]'
                }`}
              >
                {ch === ' ' ? '␣' : ch}
              </span>
            );
          })
        )}
      </div>

      {revealStatus && (
        <div
          className={`rounded-xl px-3 py-2 border-l-4 text-[14px] font-bold leading-snug ${
            result.valid
              ? 'bg-emerald-50 border-[#047857] text-[#047857]'
              : 'bg-red-50 border-[#B91C1C] text-[#B91C1C]'
          }`}
        >
          {compact ? (result.valid ? 'Hợp lệ' : result.reason) : result.reason}
        </div>
      )}
    </div>
  );
}

export function MobileMarbleTray2x2({
  step,
  setStep
}: {
  step: number;
  setStep: (s: number) => void;
}) {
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

  const cards = [
    { stepIndex: 1, expr: `${preset.total} // ${preset.cap} = ${fullTrays}`, caption: 'Thương nguyên (số khay đầy)', tone: 'blue' as const },
    { stepIndex: 2, expr: `${preset.total} % ${preset.cap} = ${rem}`, caption: 'Số dư (số bi lẻ)', tone: 'amber' as const },
    { stepIndex: 3, expr: `${preset.total} / ${preset.cap} = ${preset.floatStr}`, caption: 'Chia thực (tổng số khay)', tone: 'blue' as const }
  ];

  return (
    <div className="flex flex-col gap-3">
      {/* Presets */}
      <div className="grid grid-cols-3 gap-2">
        {presets.map((p, idx) => (
          <button
            key={p.key}
            type="button"
            onClick={() => {
              setPresetIdx(idx);
              if (step === 0) setStep(1);
            }}
            className={`min-h-[44px] rounded-xl border-2 font-mono text-[15px] font-extrabold ${
              idx === presetIdx
                ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                : 'bg-white border-slate-300 text-slate-800'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Trays 2x2 Grid */}
      <button
        type="button"
        onClick={() => setStep(step < 3 ? step + 1 : 0)}
        className="w-full text-left rounded-2xl bg-slate-50 border border-slate-300 p-3.5 space-y-3"
      >
        <div className="text-[14px] font-bold text-slate-700 text-center">
          Chia {preset.total} viên bi vào khay {preset.cap} chỗ
        </div>

        {!grouped ? (
          <div className="flex flex-wrap justify-center gap-2 py-2">
            {Array.from({ length: preset.total }, (_, idx) => (
              <span
                key={idx}
                className="w-6 h-6 rounded-full bg-[#1D4ED8] border border-blue-900 inline-block"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: fullTrays }, (_, tIdx) => (
              <div
                key={tIdx}
                className={`rounded-2xl p-2.5 border-2 bg-blue-50 flex flex-col items-center gap-2 transition-opacity ${
                  isMod ? 'opacity-40' : 'opacity-100'
                } ${isIntDiv || isFloatDiv ? 'border-[#1D4ED8]' : 'border-blue-300'}`}
              >
                <div className={`grid ${preset.cap === 4 ? 'grid-cols-2' : 'grid-cols-3'} gap-2`}>
                  {Array.from({ length: preset.cap }, (_, sIdx) => (
                    <span
                      key={sIdx}
                      className="w-6 h-6 rounded-full bg-[#1D4ED8] border border-blue-900 inline-block"
                    />
                  ))}
                </div>
                <span className="text-[12px] font-extrabold text-[#1D4ED8]">Khay {tIdx + 1}</span>
              </div>
            ))}

            {rem > 0 && (
              <div
                className={`rounded-2xl p-2.5 border-2 flex flex-col items-center gap-2 transition-opacity ${
                  isIntDiv ? 'opacity-40' : 'opacity-100'
                } ${
                  isMod
                    ? 'border-[#B45309] bg-amber-50'
                    : 'border-dashed border-slate-400 bg-white'
                }`}
              >
                <div className={`grid ${preset.cap === 4 ? 'grid-cols-2' : 'grid-cols-3'} gap-2`}>
                  {Array.from({ length: rem }, (_, j) => (
                    <span
                      key={j}
                      className="w-6 h-6 rounded-full bg-[#B45309] border border-amber-900 inline-block"
                    />
                  ))}
                  {Array.from({ length: emptyInLast }, (_, k) => (
                    <span
                      key={`empty-${k}`}
                      className="w-6 h-6 rounded-full border-2 border-dashed border-slate-400 bg-white inline-block"
                    />
                  ))}
                </div>
                <span className={`text-[12px] font-extrabold ${isMod ? 'text-[#B45309]' : 'text-slate-700'}`}>
                  Khay {totalTrays} ({preset.fracLabel})
                </span>
              </div>
            )}
          </div>
        )}
      </button>

      {/* 3 Formula Cards */}
      <div className="space-y-2">
        {cards.map((c) => {
          const active = step === c.stepIndex;
          const isAmber = c.tone === 'amber';
          return (
            <button
              key={c.expr}
              type="button"
              onClick={() => setStep(c.stepIndex)}
              className={`w-full min-h-[52px] rounded-2xl border-2 border-l-8 px-4 py-2.5 flex items-center justify-between gap-2 ${
                isAmber
                  ? 'bg-amber-50 border-amber-300 border-l-[#B45309] text-[#B45309]'
                  : 'bg-blue-50 border-blue-200 border-l-[#1D4ED8] text-[#0F172A]'
              } ${active ? 'ring-2 ring-blue-500/40' : 'opacity-80'}`}
            >
              <span className="font-mono text-[20px] font-extrabold">{c.expr}</span>
              <span className="text-[13px] font-bold text-right">{c.caption}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function MobilePriorityPyramid({
  step,
  setStep,
  showNotebookFrame
}: {
  step: number;
  setStep: (s: number) => void;
  showNotebookFrame: boolean;
}) {
  const cfg = DECK_CONFIG.priorityDemo;

  return (
    <div className="flex flex-col gap-3">
      <MobileNotebookCard visible={showNotebookFrame}>
        <div className="space-y-2">
          {cfg.tiers.map((tier) => (
            <div
              key={tier.num}
              className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                tier.highlight
                  ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                  : 'bg-white border-slate-300 text-slate-900'
              }`}
            >
              <div className="flex items-baseline gap-2">
                <span className="font-extrabold text-[16px]">{tier.num}.</span>
                {tier.label && <span className="font-bold text-[15px]">{tier.label}</span>}
                <span className="font-mono font-extrabold text-[17px]">{tier.op}</span>
              </div>
              {tier.dir && (
                <span
                  className={`px-2 py-0.5 rounded-lg text-[12px] font-extrabold ${
                    tier.highlight ? 'bg-white text-[#1D4ED8]' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {tier.dir}
                </span>
              )}
            </div>
          ))}
        </div>
      </MobileNotebookCard>

      <button
        type="button"
        onClick={() => setStep(step < 3 ? step + 1 : 0)}
        className="w-full text-left rounded-2xl bg-slate-50 border border-slate-300 border-l-[6px] border-l-[#1D4ED8] p-4 space-y-2"
      >
        <div className="text-[14px] font-extrabold text-[#1D4ED8]">{cfg.exampleHeading}</div>
        <div className="font-mono text-[20px] font-extrabold text-[#0F172A]">4 ** (2 ** 3)</div>
        {step >= 1 && (
          <div className="font-mono text-[20px] font-extrabold text-[#1D4ED8]">
            = 4 ** 8 <span className="font-sans text-[13px] text-slate-600">({cfg.step2Label})</span>
          </div>
        )}
        {step >= 2 && (
          <div className="font-mono text-[22px] font-extrabold text-[#047857]">= 65536 (ĐÚNG)</div>
        )}
      </button>

      {step >= 3 && (
        <div className="rounded-2xl bg-[#FEF2F2] border border-red-200 border-l-[6px] border-l-[#B91C1C] p-3.5 space-y-1">
          <div className="text-[13px] font-extrabold text-[#B91C1C]">{cfg.wrongTag}</div>
          <div className="font-mono text-[15px] font-extrabold text-slate-900">{cfg.wrongExpr}</div>
        </div>
      )}
    </div>
  );
}

export function MobileStringTrainVisual({
  step,
  setStep
}: {
  step: number;
  setStep: (s: number) => void;
}) {
  const [multOverride, setMultOverride] = useState<number | null>(null);
  const joined = step >= 1;
  const activeMult = multOverride !== null ? multOverride : step >= 3 ? 0 : 3;
  const showExpanded = multOverride !== null || step >= 2;
  const repeatedResult = 'A3'.repeat(activeMult);

  return (
    <div className="flex flex-col gap-3">
      {/* Band 1: Concatenation */}
      <button
        type="button"
        onClick={() => setStep(joined ? 0 : 1)}
        className="w-full text-left rounded-2xl bg-white border border-slate-300 p-4 space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[16px] font-extrabold text-slate-900">1. Phép nối (+)</span>
          <span className="font-mono text-[13px] font-extrabold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800">
            &quot;Tin &quot; + &quot;học 10&quot;
          </span>
        </div>

        <div className="font-mono text-[18px] font-extrabold flex flex-wrap items-center gap-2">
          {!joined ? (
            <>
              <span className="px-3 py-1.5 rounded-xl border-2 border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]">
                &quot;Tin &quot;
              </span>
              <span className="text-[#1D4ED8]">+</span>
              <span className="px-3 py-1.5 rounded-xl border-2 border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]">
                &quot;học 10&quot;
              </span>
            </>
          ) : (
            <span className="px-3.5 py-1.5 rounded-xl bg-[#1D4ED8] text-white">
              = &quot;Tin học 10&quot;
            </span>
          )}
        </div>
      </button>

      {/* Band 2: Repetition */}
      <div className="rounded-2xl bg-white border border-slate-300 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[16px] font-extrabold text-slate-900">2. Phép lặp (*)</span>
          <span className="font-mono text-[14px] font-extrabold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800">
            &quot;A3&quot; * {activeMult}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {[3, 2, 1, 0].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMultOverride(m)}
              className={`min-h-[44px] rounded-xl border-2 font-mono text-[15px] font-extrabold ${
                showExpanded && activeMult === m
                  ? m === 0
                    ? 'bg-[#B45309] border-[#B45309] text-white'
                    : 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                  : 'bg-slate-50 border-slate-300 text-slate-800'
              }`}
            >
              × {m}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            if (multOverride !== null) setMultOverride(null);
            else setStep(step < 3 ? step + 1 : 0);
          }}
          className="w-full text-left font-mono text-[18px] font-extrabold pt-1"
        >
          {!showExpanded ? (
            <span className="text-[#1D4ED8]">&quot;A3&quot; * 3 (chạm để tách)</span>
          ) : activeMult === 0 ? (
            <span className="px-3 py-1.5 rounded-xl border-2 border-dashed border-[#B45309] bg-amber-50 text-[#B45309] inline-block">
              = &quot;&quot; (Xâu rỗng)
            </span>
          ) : (
            <span className="text-[#047857]">= &quot;{repeatedResult}&quot;</span>
          )}
        </button>
      </div>
    </div>
  );
}
