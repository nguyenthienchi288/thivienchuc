import { motion } from 'framer-motion';
import { type ActiveSlideMeta } from '../config/deckConfig';

interface PresenterHudProps {
  slides: ActiveSlideMeta[];
  currentSlide: number;
  pinned: boolean;
  timerRemaining: number;
  timerRunning: boolean;
  milestoneLabel: string;
  soundEnabled: boolean;
  shellOpen: boolean;
  printModalOpen: boolean;
  showNotebookFrame: boolean;
  hasSlideSnippet: boolean;
  onPrevStep: () => void;
  onNextStep: () => void;
  onSelectSlide: (slideId: number) => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onToggleSound: () => void;
  onToggleNotebookFrame: () => void;
  onToggleShell: () => void;
  onOpenPrintModal: () => void;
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
  printModalOpen,
  showNotebookFrame,
  hasSlideSnippet,
  onPrevStep,
  onNextStep,
  onSelectSlide,
  onToggleTimer,
  onResetTimer,
  onToggleSound,
  onToggleNotebookFrame,
  onToggleShell,
  onOpenPrintModal,
  onRunSlideSnippet,
  onToggleFullscreen,
  onTogglePin
}: PresenterHudProps) {
  const visible = pinned;

  return (
    <div className="fixed bottom-3 inset-x-0 z-50 flex justify-center px-3 pointer-events-none">
      <motion.nav
        aria-label="Điều khiển trình chiếu"
        initial={false}
        animate={{
          y: visible ? 0 : 88,
          opacity: visible ? 1 : 0
        }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        style={{ pointerEvents: visible ? 'auto' : 'none' }}
        className="max-w-[calc(100vw-24px)] h-[50px] max-h-[54px] bg-slate-900/95 text-slate-50 border border-slate-700 rounded-xl px-2.5 py-1.5 shadow-2xl flex flex-nowrap items-center gap-1.5 whitespace-nowrap overflow-x-auto"
      >
        <button
          type="button"
          onClick={onPrevStep}
          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold whitespace-nowrap shrink-0"
        >
          Trước
        </button>

        <select
          aria-label="Chọn slide"
          value={currentSlide}
          onChange={(e) => {
            onSelectSlide(Number(e.target.value));
            e.currentTarget.blur();
          }}
          className="px-2 py-1 rounded-lg bg-slate-800 border border-slate-600 text-xs font-semibold text-slate-50 max-w-[180px] truncate shrink-0"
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
          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold whitespace-nowrap shrink-0"
        >
          Sau
        </button>

        <span className="w-px h-5 bg-slate-700 shrink-0" />

        <span className="hidden lg:inline-block text-[11px] font-semibold text-slate-300 max-w-[96px] truncate shrink-0">
          {milestoneLabel}
        </span>

        <span
          className={`font-mono text-sm font-extrabold tabular-nums min-w-[46px] text-center shrink-0 ${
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
          className="px-2.5 py-1 rounded-lg bg-blue-700 hover:bg-blue-600 border border-blue-500 text-xs font-bold whitespace-nowrap shrink-0"
        >
          {timerRunning ? 'Dừng' : 'Chạy'}
        </button>

        <button
          type="button"
          onClick={onResetTimer}
          className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold whitespace-nowrap shrink-0"
        >
          Đặt lại
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold whitespace-nowrap shrink-0"
        >
          {soundEnabled ? 'Âm: Bật' : 'Âm: Tắt'}
        </button>

        <button
          type="button"
          onClick={onToggleNotebookFrame}
          className={`px-2 py-1 rounded-lg border text-xs font-bold whitespace-nowrap shrink-0 ${
            showNotebookFrame
              ? 'bg-[#B45309] hover:bg-amber-600 border-amber-400 text-white'
              : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200'
          }`}
        >
          {showNotebookFrame ? 'Ghi bài: Bật' : 'Ghi bài: Tắt'}
        </button>

        <span className="w-px h-5 bg-slate-700 shrink-0" />

        <button
          type="button"
          disabled={!hasSlideSnippet}
          onClick={onRunSlideSnippet}
          className={`px-2.5 py-1 rounded-lg border text-xs font-bold whitespace-nowrap shrink-0 ${
            hasSlideSnippet
              ? 'bg-emerald-700 hover:bg-emerald-600 border-emerald-500 text-white'
              : 'bg-slate-800/50 border-slate-700 text-slate-500 cursor-not-allowed'
          }`}
        >
          Mẫu (Shift+P)
        </button>

        <button
          type="button"
          onClick={onToggleShell}
          className={`px-2 py-1 rounded-lg border text-xs font-bold whitespace-nowrap shrink-0 ${
            shellOpen
              ? 'bg-blue-700 border-blue-400 text-white'
              : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-100'
          }`}
        >
          Shell (P)
        </button>

        <button
          type="button"
          onClick={onOpenPrintModal}
          className={`px-2 py-1 rounded-lg border text-xs font-bold whitespace-nowrap shrink-0 ${
            printModalOpen
              ? 'bg-blue-700 border-blue-400 text-white'
              : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-100'
          }`}
        >
          In thẻ
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold whitespace-nowrap shrink-0"
        >
          Full (F)
        </button>

        <button
          type="button"
          onClick={onTogglePin}
          className="px-2.5 py-1 rounded-lg bg-blue-700 hover:bg-blue-600 border border-blue-400 text-xs font-bold text-white whitespace-nowrap shrink-0"
        >
          Đóng (M)
        </button>
      </motion.nav>
    </div>
  );
}
