import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { DECK_CONFIG, type PrintLayoutMode } from '../config/deckConfig';
import { getArucoBitMatrix } from '../engine/arucoScanner';

interface CardPrintModalProps {
  open: boolean;
  defaultTotalDesks: number;
  onClose: () => void;
}

interface DeskCardSvgProps {
  deskId: number;
  layout: PrintLayoutMode;
  className?: string;
  style?: CSSProperties;
}

function DeskCardSvg({ deskId, layout, className, style }: DeskCardSvgProps) {
  const matrix = useMemo(() => getArucoBitMatrix(deskId), [deskId]);
  const deskLabel = `Bàn ${String(deskId).padStart(2, '0')}`;
  const idLabel = `ID ${String(deskId).padStart(2, '0')}`;

  const isA5 = layout === 'a5-2up';
  const cardW = isA5 ? 142 : 198;
  const cardH = isA5 ? 198 : 284;
  const markerSize = isA5 ? 96 : 148;
  const cellSize = markerSize / 6;
  const markerX = (cardW - markerSize) / 2;
  const markerY = (cardH - markerSize) / 2;

  const letterSize = isA5 ? 12.5 : 15.5;
  const topLetterY = isA5 ? 27 : 37;
  const bottomLetterY = isA5 ? cardH - 27 : cardH - 37;
  const leftLetterX = isA5 ? 8.5 : 10;
  const rightLetterX = isA5 ? cardW - 8.5 : cardW - 10;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${cardW} ${cardH}`}
      className={className}
      style={style}
      role="img"
      aria-label={`Thẻ ${deskLabel}`}
    >
      {/* Pure white card background */}
      <rect x="0" y="0" width={cardW} height={cardH} fill="#FFFFFF" />

      {/* Thin dashed cut guide on outer border */}
      <rect
        x="0.5"
        y="0.5"
        width={cardW - 1}
        height={cardH - 1}
        fill="none"
        stroke="#94A3B8"
        strokeWidth="0.45"
        strokeDasharray="2.2 1.8"
      />

      {/* Top corner desk & ID labels */}
      <text
        x={isA5 ? 7 : 9}
        y={isA5 ? 11 : 14}
        fill="#000000"
        fontSize={isA5 ? 6.5 : 8}
        fontWeight="800"
        fontFamily="'Be Vietnam Pro', Arial, sans-serif"
      >
        {deskLabel}
      </text>
      <text
        x={isA5 ? cardW - 7 : cardW - 9}
        y={isA5 ? 11 : 14}
        textAnchor="end"
        fill="#475569"
        fontSize={isA5 ? 5.2 : 6.5}
        fontWeight="700"
        fontFamily="'JetBrains Mono', monospace"
      >
        {idLabel}
      </text>

      {/* Four answer letters strictly outside the white Quiet Zone, rotated per edge convention */}
      <text
        x={cardW / 2}
        y={topLetterY}
        textAnchor="middle"
        dominantBaseline="central"
        fill="#000000"
        fontSize={letterSize}
        fontWeight="800"
        fontFamily="'Be Vietnam Pro', Arial, sans-serif"
      >
        A
      </text>

      <text
        x={rightLetterX}
        y={cardH / 2}
        textAnchor="middle"
        dominantBaseline="central"
        transform={`rotate(90, ${rightLetterX}, ${cardH / 2})`}
        fill="#000000"
        fontSize={letterSize}
        fontWeight="800"
        fontFamily="'Be Vietnam Pro', Arial, sans-serif"
      >
        B
      </text>

      <text
        x={cardW / 2}
        y={bottomLetterY}
        textAnchor="middle"
        dominantBaseline="central"
        transform={`rotate(180, ${cardW / 2}, ${bottomLetterY})`}
        fill="#000000"
        fontSize={letterSize}
        fontWeight="800"
        fontFamily="'Be Vietnam Pro', Arial, sans-serif"
      >
        C
      </text>

      <text
        x={leftLetterX}
        y={cardH / 2}
        textAnchor="middle"
        dominantBaseline="central"
        transform={`rotate(-90, ${leftLetterX}, ${cardH / 2})`}
        fill="#000000"
        fontSize={letterSize}
        fontWeight="800"
        fontFamily="'Be Vietnam Pro', Arial, sans-serif"
      >
        D
      </text>

      {/* Center ArUco 4x4 marker (6x6 grid with 1-cell solid black border) */}
      <rect
        x={markerX}
        y={markerY}
        width={markerSize}
        height={markerSize}
        fill="#000000"
        shapeRendering="crispEdges"
      />
      {matrix.map((row, r) =>
        row.map((bit, c) =>
          bit === 1 ? (
            <rect
              key={`${r}-${c}`}
              x={markerX + (c + 1) * cellSize}
              y={markerY + (r + 1) * cellSize}
              width={cellSize}
              height={cellSize}
              fill="#FFFFFF"
              shapeRendering="crispEdges"
            />
          ) : null
        )
      )}

      {/* Bottom outer instruction */}
      <text
        x={cardW / 2}
        y={isA5 ? cardH - 6.5 : cardH - 8}
        textAnchor="middle"
        fill="#334155"
        fontSize={isA5 ? 4.3 : 5.4}
        fontWeight="600"
        fontFamily="'Be Vietnam Pro', Arial, sans-serif"
      >
        Cầm mép trắng - Đưa chữ đáp án lên đỉnh trên
      </text>
    </svg>
  );
}

export function CardPrintModal({ open, defaultTotalDesks, onClose }: CardPrintModalProps) {
  const maxDesks = DECK_CONFIG.webcamQuizConfig.maxDesks;
  const [deskCount, setDeskCount] = useState<number>(() =>
    Math.min(maxDesks, Math.max(1, defaultTotalDesks || DECK_CONFIG.webcamQuizConfig.defaultTotalDesks))
  );
  const [layout, setLayout] = useState<PrintLayoutMode>(DECK_CONFIG.webcamQuizConfig.defaultPrintLayout);

  useEffect(() => {
    if (open) {
      setDeskCount(
        Math.min(maxDesks, Math.max(1, defaultTotalDesks || DECK_CONFIG.webcamQuizConfig.defaultTotalDesks))
      );
    }
  }, [open, defaultTotalDesks, maxDesks]);

  const deskIds = useMemo(
    () => Array.from({ length: Math.min(maxDesks, Math.max(1, deskCount)) }, (_, idx) => idx + 1),
    [deskCount, maxDesks]
  );

  const pages = useMemo(() => {
    const perPage = layout === 'a5-2up' ? 2 : 1;
    const chunks: number[][] = [];
    for (let i = 0; i < deskIds.length; i += perPage) {
      chunks.push(deskIds.slice(i, i + perPage));
    }
    return chunks;
  }, [deskIds, layout]);

  if (!open) return null;

  const isA5 = layout === 'a5-2up';
  const pageRuleCss = isA5
    ? '@media print { @page { size: A4 landscape; margin: 5mm; } }'
    : '@media print { @page { size: A4 portrait; margin: 5mm; } }';

  function updateDeskCount(raw: number) {
    if (!Number.isFinite(raw)) return;
    setDeskCount(Math.min(maxDesks, Math.max(1, Math.round(raw))));
  }

  return (
    <>
      {/* Dynamic @page orientation for print */}
      <style>{pageRuleCss}</style>

      {/* Screen Preview Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Công cụ tạo và in thẻ bàn ArUco 4x4"
        className="no-print fixed inset-0 z-50 bg-slate-900/75 flex items-center justify-center p-4"
      >
        <div className="w-full max-w-[1220px] max-h-[92vh] bg-white rounded-2xl border border-slate-300 shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Công cụ tạo và in bộ thẻ bàn ArUco 4x4 (xoay 4 chiều)
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Từ điển {DECK_CONFIG.webcamQuizConfig.dictionaryName} (ID 01–{String(maxDesks).padStart(2, '0')}) đồng bộ trực tiếp với bộ quét webcam.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-sm font-bold"
            >
              Đóng (Esc)
            </button>
          </div>

          {/* Controls */}
          <div className="px-6 py-4 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-5">
              {/* Desk count control */}
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-800">Số lượng bàn:</span>
                <button
                  type="button"
                  onClick={() => updateDeskCount(deskCount - 1)}
                  className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 font-extrabold text-slate-800"
                >
                  -
                </button>
                <input
                  type="number"
                  min={1}
                  max={maxDesks}
                  value={deskCount}
                  onChange={(e) => updateDeskCount(Number(e.target.value))}
                  aria-label="Số lượng bàn cần in"
                  className="w-16 h-8 text-center font-mono font-bold text-slate-900 border border-slate-300 rounded-lg focus:border-blue-700 outline-none"
                />
                <button
                  type="button"
                  onClick={() => updateDeskCount(deskCount + 1)}
                  className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 font-extrabold text-slate-800"
                >
                  +
                </button>
                <span className="text-xs font-semibold text-slate-500">(1–{maxDesks})</span>
              </div>

              {/* Layout mode selector */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-slate-800">Khổ in:</span>
                <button
                  type="button"
                  onClick={() => setLayout('a5-2up')}
                  className={`px-3 py-1.5 rounded-lg border text-sm font-bold transition-colors ${
                    isA5
                      ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-800'
                  }`}
                >
                  2 thẻ / trang A4 (khổ A5 - khuyên dùng)
                </button>
                <button
                  type="button"
                  onClick={() => setLayout('a4-1up')}
                  className={`px-3 py-1.5 rounded-lg border text-sm font-bold transition-colors ${
                    !isA5
                      ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-800'
                  }`}
                >
                  1 thẻ / trang A4 (cỡ lớn phòng sâu 8–10m)
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-slate-600 tabular-nums">
                {deskIds.length} thẻ = {pages.length} trang {isA5 ? 'A4 ngang' : 'A4 dọc'}
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2.5 rounded-xl bg-[#047857] hover:bg-emerald-700 text-white text-sm font-extrabold shadow-sm"
              >
                In / Lưu PDF
              </button>
            </div>
          </div>

          {/* Scrollable Print Preview */}
          <div className="flex-1 min-h-0 overflow-y-auto bg-[#F8FAFC] p-6">
            <div className="max-w-[1060px] mx-auto space-y-6">
              {pages.map((pageDesks, pIdx) => (
                <div
                  key={pIdx}
                  className="bg-white border border-slate-300 rounded-xl p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-3 pb-2 border-b border-slate-200">
                    <span>
                      Trang {pIdx + 1} / {pages.length} ({isA5 ? 'A4 ngang - 2 thẻ A5' : 'A4 dọc - 1 thẻ lớn'})
                    </span>
                    <span>
                      {pageDesks.map((id) => `Bàn ${String(id).padStart(2, '0')}`).join('  |  ')}
                    </span>
                  </div>

                  <div
                    className={
                      isA5
                        ? 'grid grid-cols-1 sm:grid-cols-2 gap-4 justify-items-center'
                        : 'flex justify-center'
                    }
                  >
                    {pageDesks.map((deskId) => (
                      <DeskCardSvg
                        key={deskId}
                        deskId={deskId}
                        layout={layout}
                        className={
                          isA5
                            ? 'w-full max-w-[330px] h-auto border border-slate-200 shadow-xs'
                            : 'w-full max-w-[400px] h-auto border border-slate-200 shadow-xs'
                        }
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Print-only A4 Sheet Pages */}
      <div className="print-cards-root hidden print:block">
        {pages.map((pageDesks, pIdx) => (
          <div
            key={pIdx}
            className="print-page flex items-center justify-center bg-white"
            style={{
              width: isA5 ? '286mm' : '199mm',
              height: isA5 ? '199mm' : '286mm',
              gap: isA5 ? '2mm' : '0'
            }}
          >
            {pageDesks.map((deskId) => (
              <DeskCardSvg
                key={deskId}
                deskId={deskId}
                layout={layout}
                className="block shrink-0"
                style={{
                  width: isA5 ? '142mm' : '198mm',
                  height: isA5 ? '198mm' : '284mm'
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
