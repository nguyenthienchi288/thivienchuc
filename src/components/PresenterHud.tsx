import { useState } from 'react';
import { motion } from 'framer-motion';
import { DECK_CONFIG, type ActiveSlideMeta } from '../config/deckConfig';

interface PresenterHudProps {
  slides: ActiveSlideMeta[];
  currentSlide: number;
  pinned: boolean;
  timerRemaining: number;
  timerRunning: boolean;
  milestoneLabel: string;
  soundEnabled: boolean;
  shellOpen: boolean;
  hasSlideSnippet: boolean;
  onPrevStep: () => void;
  onNextStep: () => void;
  onSelectSlide: (slideId: number) => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onToggleSound: () => void;
  onToggleShell: () => void;
  onRunSlideSnippet: () => void;
  onToggleFullscreen: () => void;
  onTogglePin: () => void;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function PresenterHud({
  slides,
  currentSlide,
  pinned,
  timerRemaining,
  timerRunning,
  milestoneLabel,
  soundEnabled,
  shellOpen,
  hasSlideSnippet,
  onPrevStep,
  onNextStep,
  onSelectSlide,
  onToggleTimer,
  onResetTimer,
  onToggleSound,
  onToggleShell,
  onRunSlideSnippet,
  onToggleFullscreen,
  onTogglePin
}: PresenterHudProps) {
  const [hovered, setHovered] = useState(false);
  const visible = !DECK_CONFIG.autoHideHud || hovered || pinned || timerRemaining === 0;

  return (
    <>
      <div
        className="fixed inset-x-0 bottom-0 h-14 z-30"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      />

      <motion.nav
        aria-label="Điều khiển trình chiếu"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        initial={false}
        animate={{
          y: visible ? 0 : 96,
          opacity: visible ? 1 : 0
        }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        style={{ pointerEvents: visible ? 'auto' : 'none' }}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-[97vw] bg-slate-900/95 text-slate-50 border border-slate-700 rounded-xl px-3.5 py-2 shadow-2xl flex flex-wrap items-center justify-center gap-2"
      >
        <button
          type="button"
          onClick={onPrevStep}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm font-bold whitespace-nowrap"
        >
          Trước
        </button>

        <select
          aria-label="Chọn slide"
          value={currentSlide}
          onChange={(e) => onSelectSlide(Number(e.target.value))}
          className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-600 text-sm font-semibold text-slate-50 max-w-[260px]"
        >
          {slides.map((s) => (
            <option key={s.key} value={s.id}>
              {s.nav}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onNextStep}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm font-bold whitespace-nowrap"
        >
          Sau
        </button>

        <span className="hidden md:inline-block w-px h-5 bg-slate-700 mx-0.5" />

        <span className="hidden sm:inline-block text-xs font-semibold text-slate-300 max-w-[130px] truncate">
          {milestoneLabel}
        </span>

        <span
          className={`font-mono text-base font-extrabold tabular-nums min-w-[58px] text-center ${
            timerRemaining === 0
              ? 'text-red-300'
              : timerRemaining <= 10
                ? 'text-amber-300'
                : 'text-white'
          }`}
        >
          {formatTime(timerRemaining)}
        </span>

        <button
          type="button"
          onClick={onToggleTimer}
          className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-600 border border-blue-500 text-sm font-bold whitespace-nowrap"
        >
          {timerRunning ? 'Tạm dừng' : 'Bắt đầu'}
        </button>

        <button
          type="button"
          onClick={onResetTimer}
          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm font-bold whitespace-nowrap"
        >
          Đặt lại
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          className="hidden sm:inline-block px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm font-bold whitespace-nowrap"
        >
          {soundEnabled ? 'Âm: Bật' : 'Âm: Tắt'}
        </button>

        <span className="hidden md:inline-block w-px h-5 bg-slate-700 mx-0.5" />

        <button
          type="button"
          disabled={!hasSlideSnippet}
          onClick={onRunSlideSnippet}
          className={`px-3 py-1.5 rounded-lg border text-sm font-bold whitespace-nowrap ${
            hasSlideSnippet
              ? 'bg-emerald-700 hover:bg-emerald-600 border-emerald-500 text-white'
              : 'bg-slate-800/50 border-slate-700 text-slate-500 cursor-not-allowed'
          }`}
        >
          Chạy mẫu slide này trên Shell
        </button>

        <button
          type="button"
          onClick={onToggleShell}
          className={`px-3 py-1.5 rounded-lg border text-sm font-bold whitespace-nowrap ${
            shellOpen
              ? 'bg-blue-700 border-blue-400 text-white'
              : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-100'
          }`}
        >
          Python Shell (P)
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          className="hidden sm:inline-block px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm font-bold whitespace-nowrap"
        >
          Toàn màn hình
        </button>

        <button
          type="button"
          onClick={onTogglePin}
          className={`px-2.5 py-1.5 rounded-lg border text-sm font-bold whitespace-nowrap ${
            pinned
              ? 'bg-blue-700 border-blue-400 text-white'
              : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-100'
          }`}
        >
          {pinned ? 'Đã ghim (M)' : 'Ghim (M)'}
        </button>
      </motion.nav>
    </>
  );
}
