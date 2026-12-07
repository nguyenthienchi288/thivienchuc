import { useEffect, useState, type ReactNode } from 'react';
import { DECK_CONFIG } from '../config/deckConfig';

interface SlideStageProps {
  currentSlide: number;
  totalSlides: number;
  currentStep: number;
  totalSteps: number;
  onToggleHud?: () => void;
  children: ReactNode;
}

export function SlideStage({
  currentSlide,
  totalSlides,
  currentStep,
  totalSteps,
  onToggleHud,
  children
}: SlideStageProps) {
  const [scale, setScale] = useState(1);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    function recompute() {
      const w = window.innerWidth || DECK_CONFIG.stageWidth;
      const h = window.innerHeight || DECK_CONFIG.stageHeight;
      if (w <= 640 && h > w) {
        setIsMobile(true);
        setScale(1);
        return;
      }
      setIsMobile(false);
      const pad = document.fullscreenElement ? 0 : 12;
      const nextScale = Math.min(
        (w - pad) / DECK_CONFIG.stageWidth,
        (h - pad) / DECK_CONFIG.stageHeight
      );
      setScale(Math.max(0.25, nextScale));
    }

    recompute();
    window.addEventListener('resize', recompute);
    window.addEventListener('orientationchange', recompute);
    document.addEventListener('fullscreenchange', recompute);
    return () => {
      window.removeEventListener('resize', recompute);
      window.removeEventListener('orientationchange', recompute);
      document.removeEventListener('fullscreenchange', recompute);
    };
  }, []);

  const progressPct = ((currentSlide / totalSlides) * 100).toFixed(2);
  const pageLabel = `${String(currentSlide).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`;
  const versionTag = `v${__APP_VERSION__} · ${__APP_COMMIT__}`;

  if (isMobile) {
    return (
      <div className="mobile-stage min-h-[100dvh] w-full bg-white text-slate-900 px-5 pt-8 pb-24 flex flex-col justify-between gap-6">
        <div className="flex-1 flex flex-col justify-center gap-6">{children}</div>
        {DECK_CONFIG.showSlideNumber && (
          <div className="flex items-center justify-between pt-3 border-t border-slate-200 text-sm font-bold text-slate-500 tabular-nums">
            <div className="flex items-center gap-2">
              <span>{pageLabel}</span>
              <span className="font-mono text-[11px] font-semibold text-slate-400">
                {versionTag}
              </span>
            </div>
            <div className="flex items-center gap-3">
              {totalSteps > 0 && (
                <span>
                  Nhịp {currentStep} / {totalSteps}
                </span>
              )}
              {onToggleHud && (
                <button
                  type="button"
                  onClick={onToggleHud}
                  aria-label="Mở thanh điều khiển"
                  className="text-[16px] font-bold text-slate-500 opacity-30 hover:opacity-80 px-2 py-0.5 rounded"
                >
                  Menu
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="w-screen h-screen h-[100dvh] bg-[#111827] flex items-center justify-center overflow-hidden relative select-none">
      <main
        style={{
          width: `${DECK_CONFIG.stageWidth}px`,
          height: `${DECK_CONFIG.stageHeight}px`,
          transform: `scale(${scale})`
        }}
        className="desktop-stage bg-white relative overflow-hidden shrink-0 origin-center shadow-[0_28px_80px_rgba(0,0,0,0.55)] flex flex-col"
      >
        <div className="w-full h-full px-20 pt-14 pb-16 flex flex-col justify-between">
          {children}
        </div>

        {/* Bottom-left subtle version + commit badge */}
        <div className="absolute bottom-5 left-14 pointer-events-none select-none z-10 font-mono text-[15px] font-semibold text-slate-400/80 tabular-nums whitespace-nowrap">
          {versionTag}
        </div>

        {/* Bottom-right page number, step dots & subtle manual HUD Menu trigger */}
        {DECK_CONFIG.showSlideNumber && (
          <div className="absolute bottom-5 right-14 pr-2 flex items-center gap-5 pointer-events-none z-10 whitespace-nowrap">
            {totalSteps > 0 && (
              <div className="flex items-center gap-2.5">
                {Array.from({ length: totalSteps + 1 }, (_, i) => (
                  <span
                    key={i}
                    className={`h-2.5 w-2.5 rounded-full transition-all duration-200 ${
                      i <= currentStep ? 'bg-blue-700' : 'bg-slate-300'
                    } ${i === currentStep ? 'scale-125' : ''}`}
                  />
                ))}
              </div>
            )}
            <span className="text-[24px] font-bold text-slate-500 tabular-nums">{pageLabel}</span>
            {onToggleHud && (
              <button
                type="button"
                onClick={onToggleHud}
                aria-label="Mở thanh điều khiển (M)"
                className="pointer-events-auto text-[16px] font-bold text-slate-500 opacity-25 hover:opacity-80 px-2 py-0.5 rounded transition-opacity"
              >
                Menu
              </button>
            )}
          </div>
        )}

        {/* 4px flush progress bar */}
        <div className="absolute inset-x-0 bottom-0 h-1 bg-slate-200 z-10">
          <div
            className="h-full bg-blue-700 transition-all duration-250"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </main>
    </div>
  );
}
