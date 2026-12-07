import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { pyRepr, type PyValue } from '../engine/pyShellEngine';
import type { ShellLogEntry } from '../components/PythonShellDrawer';

interface MobilePythonSheetProps {
  open: boolean;
  env: Record<string, PyValue>;
  logs: ShellLogEntry[];
  hasSlideSnippet: boolean;
  onClose: () => void;
  onSubmitCommand: (code: string) => void;
  onRunLines: (lines: string[], resetFirst?: boolean) => void;
  onRunCurrentSlideShell: () => void;
  onResetEnv: () => void;
  onClearLogs: () => void;
}

export function MobilePythonSheet({
  open,
  env,
  logs,
  hasSlideSnippet,
  onClose,
  onSubmitCommand,
  onRunLines,
  onRunCurrentSlideShell,
  onResetEnv,
  onClearLogs
}: MobilePythonSheetProps) {
  const [input, setInput] = useState('');
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, logs]);

  if (!open) return null;

  const envKeys = Object.keys(env);

  function handleSubmit() {
    if (!input.trim()) return;
    onSubmitCommand(input);
    setInput('');
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Python 3 Interactive Shell di động"
      className="fixed inset-0 z-50 bg-slate-900/65 flex flex-col justify-end"
    >
      <div className="bg-[#0B1220] text-slate-200 rounded-t-3xl border-t-2 border-slate-700 h-[82dvh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 bg-slate-800 border-b border-slate-700 flex items-center justify-between gap-2 shrink-0">
          <span className="font-mono text-[14px] font-extrabold text-blue-300 truncate">
            &gt;&gt;&gt; Python 3 Shell
          </span>
          <div className="flex items-center gap-1.5">
            {hasSlideSnippet && (
              <button
                type="button"
                onClick={onRunCurrentSlideShell}
                className="min-h-[38px] px-2.5 rounded-lg bg-[#047857] text-white font-mono text-[12px] font-bold"
              >
                Mẫu slide
              </button>
            )}
            <button
              type="button"
              onClick={onResetEnv}
              className="min-h-[38px] px-2.5 rounded-lg bg-slate-900 border border-slate-600 text-slate-200 font-mono text-[12px]"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={onClearLogs}
              className="min-h-[38px] px-2.5 rounded-lg bg-slate-900 border border-slate-600 text-slate-200 font-mono text-[12px]"
            >
              Xóa
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] px-3 rounded-lg bg-red-950 border border-red-500/70 text-red-200 font-mono text-[12px] font-bold"
            >
              Đóng
            </button>
          </div>
        </div>

        {/* RAM Chips */}
        <div className="px-3.5 py-2 bg-slate-900 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto font-mono text-[12px] shrink-0">
          <span className="text-slate-400 font-bold shrink-0">RAM:</span>
          {envKeys.length === 0 ? (
            <span className="text-slate-500">(trống)</span>
          ) : (
            envKeys.map((k) => (
              <span
                key={k}
                className="bg-slate-800 border border-blue-500/60 text-blue-100 px-2 py-0.5 rounded font-bold shrink-0"
              >
                {k}={pyRepr(env[k])}
              </span>
            ))
          )}
        </div>

        {/* Quick Snippets */}
        <div className="px-3.5 py-2 bg-[#0F172A] border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto shrink-0">
          <button
            type="button"
            onClick={() =>
              onRunLines(
                ['pi = 3.14159', 'r = 12', 'chu_vi = 2 * pi * r', 'print(chu_vi)'],
                true
              )
            }
            className="min-h-[36px] px-2.5 rounded-lg bg-slate-800 border border-slate-600 font-mono text-[12px] shrink-0"
          >
            Hình tròn r=12
          </button>
          <button
            type="button"
            onClick={() => onRunLines(['14 / 4', '14 // 4', '14 % 4'])}
            className="min-h-[36px] px-2.5 rounded-lg bg-slate-800 border border-slate-600 font-mono text-[12px] shrink-0"
          >
            14/4; //; %
          </button>
          <button
            type="button"
            onClick={() => onRunLines(['4 ** 2 ** 3'])}
            className="min-h-[36px] px-2.5 rounded-lg bg-slate-800 border border-slate-600 font-mono text-[12px] shrink-0"
          >
            4**2**3
          </button>
          <button
            type="button"
            onClick={() => onRunLines(['"10" * 2 + "A3"'])}
            className="min-h-[36px] px-2.5 rounded-lg bg-slate-800 border border-slate-600 font-mono text-[12px] shrink-0"
          >
            &quot;10&quot;*2+&quot;A3&quot;
          </button>
        </div>

        {/* Console Output */}
        <div className="mobile-shell-scroll py-3 font-mono text-[14px] leading-relaxed space-y-2">
          <div className="text-slate-400 text-[12px] italic">
            Python 3.x Classroom Sandbox (Offline)
          </div>
          {logs.map((entry) =>
            entry.kind === 'sys' ? (
              <div key={entry.id} className="text-slate-400 text-[12px] italic">
                {entry.text}
              </div>
            ) : (
              <div key={entry.id}>
                <div className="text-slate-50 font-bold break-all">
                  <span className="text-blue-300 mr-1.5">&gt;&gt;&gt;</span>
                  {entry.cmd}
                </div>
                {entry.outputs && entry.outputs.length > 0 && (
                  <div className="text-emerald-300 whitespace-pre-wrap break-words pl-1">
                    {entry.outputs.join('\n')}
                  </div>
                )}
                {entry.error && (
                  <div className="text-red-300 bg-red-950/50 border-l-2 border-red-500 px-2 py-1 rounded mt-0.5 whitespace-pre-wrap">
                    {entry.error}
                  </div>
                )}
              </div>
            )
          )}
          <div ref={logEndRef} />
        </div>

        {/* Prompt Input (16px avoids Safari iOS auto-zoom) */}
        <div className="mobile-shell-sheet pt-2.5 px-3 bg-slate-800 border-t border-slate-700 flex items-center gap-2 shrink-0">
          <span className="font-mono font-extrabold text-[16px] text-blue-300">&gt;&gt;&gt;</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            spellCheck={false}
            placeholder="Nhập lệnh Python..."
            className="flex-1 min-w-0 min-h-[44px] font-mono text-[16px] bg-[#0F172A] text-white border border-slate-600 focus:border-blue-400 rounded-xl px-3 py-2 outline-none"
          />
          <button
            type="button"
            onClick={handleSubmit}
            className="min-h-[44px] px-4 rounded-xl bg-[#1D4ED8] text-white text-[14px] font-extrabold shrink-0"
          >
            Chạy
          </button>
        </div>
      </div>
    </div>
  );
}
