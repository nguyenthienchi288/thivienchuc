interface WorksheetLayoutVisualProps {
  faceLabel: string;
  sgkRef: string;
  reminderText: string;
}

function DraftLinesSvg() {
  return (
    <svg viewBox="0 0 240 58" className="w-full max-w-[240px] h-auto mt-1" aria-hidden="true">
      <line x1="6" y1="12" x2="234" y2="12" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
      <line x1="6" y1="30" x2="205" y2="30" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
      <line x1="6" y1="48" x2="175" y2="48" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function FlowArrowSvg({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 54 28" className="hidden md:block w-12 h-7 shrink-0" aria-hidden="true">
      <line x1="2" y1="14" x2="38" y2="14" stroke={color} strokeWidth="5" strokeLinecap="round" />
      <polygon points="34,4 52,14 34,24" fill={color} />
    </svg>
  );
}

export function WorksheetLayoutVisual({
  faceLabel,
  sgkRef,
  reminderText
}: WorksheetLayoutVisualProps) {
  return (
    <div className="flex flex-col gap-5 w-full">
      {/* A4 3-Column Sheet Simulation */}
      <div className="w-full bg-white border-2 border-slate-300 rounded-3xl shadow-sm overflow-hidden">
        <div className="bg-slate-100 border-b-2 border-slate-200 px-8 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <span className="px-5 py-1 rounded-xl bg-blue-700 text-white text-[24px] md:text-[38px] font-extrabold leading-tight">
              {faceLabel}
            </span>
            <span className="text-[24px] md:text-[40px] font-bold text-slate-800 leading-tight">
              {reminderText}
            </span>
          </div>

          <span className="text-[24px] md:text-[40px] font-extrabold text-blue-700 leading-tight">
            {sgkRef}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[0.82fr_1.36fr_0.82fr] gap-5 p-5 bg-slate-50/70">
          {/* Column 1: Individual 1 */}
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white px-5 py-4 flex flex-col items-center justify-center text-center gap-2.5">
            <div className="text-[26px] md:text-[42px] font-extrabold text-slate-800 leading-tight">
              Cá nhân 1
            </div>
            <span className="px-4 py-1 rounded-xl bg-slate-100 border border-slate-300 text-[22px] md:text-[36px] font-bold text-slate-700 leading-tight">
              1 phút
            </span>
            <DraftLinesSvg />
          </div>

          {/* Center Column: Pair Consensus */}
          <div className="rounded-2xl border-[3px] border-blue-700 bg-blue-50/85 px-6 py-4 flex flex-col items-center justify-center text-center gap-2.5">
            <div className="text-[30px] md:text-[50px] font-extrabold text-blue-700 leading-tight">
              Thống nhất bàn
            </div>
            <span className="px-5 py-1 rounded-xl bg-blue-700 text-white text-[24px] md:text-[40px] font-extrabold leading-tight">
              3 phút
            </span>
            <div className="text-[22px] md:text-[36px] font-bold text-slate-700 leading-tight">
              Chốt đáp án cặp đôi vào cột giữa
            </div>
          </div>

          {/* Column 3: Individual 2 */}
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white px-5 py-4 flex flex-col items-center justify-center text-center gap-2.5">
            <div className="text-[26px] md:text-[42px] font-extrabold text-slate-800 leading-tight">
              Cá nhân 2
            </div>
            <span className="px-4 py-1 rounded-xl bg-slate-100 border border-slate-300 text-[22px] md:text-[36px] font-bold text-slate-700 leading-tight">
              1 phút
            </span>
            <DraftLinesSvg />
          </div>
        </div>
      </div>

      {/* 3-Milestone Timeline */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-3">
        <div className="rounded-2xl border-2 border-slate-300 bg-slate-100 px-6 py-3 text-center text-[26px] md:text-[44px] font-extrabold text-slate-900 leading-tight">
          1p Cá nhân
        </div>

        <FlowArrowSvg color="#1D4ED8" />

        <div className="rounded-2xl border-2 border-blue-700 bg-blue-50 px-6 py-3 text-center text-[26px] md:text-[44px] font-extrabold text-blue-700 leading-tight">
          3p Cặp đôi
        </div>

        <FlowArrowSvg color="#047857" />

        <div className="rounded-2xl border-2 border-emerald-700 bg-emerald-50 px-6 py-3 text-center text-[26px] md:text-[44px] font-extrabold text-emerald-700 leading-tight">
          2p Chấm chéo
        </div>
      </div>
    </div>
  );
}
