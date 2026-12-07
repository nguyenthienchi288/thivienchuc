import type { ActiveSlideMeta } from '../config/deckConfig';
import { formatMobileTime, MOBILE_LABELS } from './mobileConfig';

interface MobileMenuSheetProps {
  open: boolean;
  slides: ActiveSlideMeta[];
  currentSlide: number;
  timerRemaining: number;
  timerRunning: boolean;
  milestoneLabel: string;
  soundEnabled: boolean;
  showNotebookFrame: boolean;
  onClose: () => void;
  onSelectSlide: (slideId: number) => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onToggleSound: () => void;
  onToggleNotebookFrame: () => void;
  onOpenScoreboard: () => void;
  onOpenPrintModal: () => void;
  onSwitchToDesktop: () => void;
}

export function MobileMenuSheet({
  open,
  slides,
  currentSlide,
  timerRemaining,
  timerRunning,
  milestoneLabel,
  soundEnabled,
  showNotebookFrame,
  onClose,
  onSelectSlide,
  onToggleTimer,
  onResetTimer,
  onToggleSound,
  onToggleNotebookFrame,
  onOpenScoreboard,
  onOpenPrintModal,
  onSwitchToDesktop
}: MobileMenuSheetProps) {
  if (!open) return null;

  const versionTag = `v${__APP_VERSION__} · ${__APP_COMMIT__}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mục lục và điều khiển"
      className="fixed inset-0 z-50 bg-slate-900/60 flex flex-col justify-end"
    >
      <div className="bg-white rounded-t-3xl border-t border-slate-300 h-[84dvh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <div>
            <h2 className="text-[17px] font-extrabold text-[#0F172A]">Mục lục &amp; Điều khiển</h2>
            <div className="font-mono text-[12px] font-semibold text-slate-500">{versionTag}</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 rounded-xl bg-slate-200 text-[#0F172A] text-[14px] font-extrabold"
          >
            Đóng
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="mobile-shell-scroll mobile-shell-sheet py-3.5 space-y-4">
          {/* Timer Card */}
          <div className="rounded-2xl bg-slate-900 text-white p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-bold text-slate-300">{milestoneLabel}</span>
              <span className="font-mono text-[22px] font-extrabold tabular-nums">
                {formatMobileTime(timerRemaining)}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={onToggleTimer}
                className="min-h-[44px] rounded-xl bg-[#1D4ED8] text-white text-[13px] font-extrabold"
              >
                {timerRunning ? 'Dừng' : 'Chạy'}
              </button>
              <button
                type="button"
                onClick={onResetTimer}
                className="min-h-[44px] rounded-xl bg-slate-700 text-slate-100 text-[13px] font-bold"
              >
                Đặt lại
              </button>
              <button
                type="button"
                onClick={onToggleSound}
                className="min-h-[44px] rounded-xl bg-slate-700 text-slate-100 text-[13px] font-bold"
              >
                {soundEnabled ? 'Âm: Bật' : 'Âm: Tắt'}
              </button>
            </div>
          </div>

          {/* Display & Tools */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onToggleNotebookFrame}
              className={`min-h-[46px] rounded-xl border text-[13px] font-extrabold px-3 ${
                showNotebookFrame
                  ? 'bg-[#B45309] border-[#B45309] text-white'
                  : 'bg-white border-slate-300 text-slate-800'
              }`}
            >
              {showNotebookFrame ? 'Ghi bài: Bật' : 'Ghi bài: Tắt'}
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenScoreboard();
              }}
              className="min-h-[46px] rounded-xl border border-emerald-300 bg-emerald-50 text-[#047857] text-[13px] font-extrabold px-3"
            >
              Bảng điểm bàn
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPrintModal();
              }}
              className="min-h-[46px] rounded-xl border border-slate-300 bg-white text-slate-800 text-[13px] font-extrabold px-3"
            >
              In thẻ bàn
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onSwitchToDesktop();
              }}
              className="min-h-[46px] rounded-xl border border-blue-300 bg-blue-50 text-[#1D4ED8] text-[13px] font-extrabold px-3"
            >
              {MOBILE_LABELS.switchDesktopBtn}
            </button>
          </div>

          {/* 24 Slides Directory */}
          <div className="space-y-1.5">
            <div className="text-[13px] font-extrabold uppercase tracking-wider text-slate-500 px-1">
              Danh sách {slides.length} slide
            </div>
            <div className="space-y-1.5">
              {slides.map((s) => {
                const active = s.id === currentSlide;
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => {
                      onSelectSlide(s.id);
                      onClose();
                    }}
                    className={`w-full min-h-[46px] text-left rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                        : 'bg-white border-slate-200 text-[#0F172A]'
                    }`}
                  >
                    <span className="text-[14px] font-bold truncate">{s.nav}</span>
                    {s.steps > 0 && (
                      <span
                        className={`text-[11px] font-mono font-bold shrink-0 ${
                          active ? 'text-blue-100' : 'text-slate-400'
                        }`}
                      >
                        {s.steps + 1} nhịp
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
