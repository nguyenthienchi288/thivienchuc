import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import { pyRepr, type PyValue } from '../engine/pyShellEngine';

export interface ShellLogEntry {
  id: number;
  kind: 'cmd' | 'sys';
  cmd?: string;
  outputs?: string[];
  error?: string | null;
  text?: string;
}

interface PythonShellDrawerProps {
  open: boolean;
  env: Record<string, PyValue>;
  logs: ShellLogEntry[];
  onClose: () => void;
  onSubmitCommand: (code: string) => void;
  onRunLines: (lines: string[], resetFirst?: boolean) => void;
  onResetEnv: () => void;
  onClearLogs: () => void;
}

export function PythonShellDrawer({
  open,
  env,
  logs,
  onClose,
  onSubmitCommand,
  onRunLines,
  onResetEnv,
  onClearLogs
}: PythonShellDrawerProps) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 140);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  function handleSubmit() {
    if (!input.trim()) return;
    onSubmitCommand(input);
    setHistory((prev) => [input, ...prev]);
    setHistIdx(-1);
    setInput('');
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length && histIdx < history.length - 1) {
        const nextIdx = histIdx + 1;
        setHistIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx > 0) {
        const nextIdx = histIdx - 1;
        setHistIdx(nextIdx);
        setInput(history[nextIdx]);
      } else {
        setHistIdx(-1);
        setInput('');
      }
    }
  }

  const envKeys = Object.keys(env);

  return (
    <motion.aside
      aria-label="Python 3 Interactive Shell"
      initial={false}
      animate={{ x: open ? 0 : '100%' }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      style={{ pointerEvents: open ? 'auto' : 'none' }}
      className="fixed top-0 right-0 bottom-0 w-[min(600px,94vw)] bg-[#0B1220] text-slate-200 border-l-2 border-slate-700 shadow-2xl flex flex-col z-50"
    >
      <div className="px-4 py-3 bg-slate-800 border-b border-slate-700 flex items-center justify-between gap-2">
        <span className="font-mono text-base font-bold text-blue-300">
          &gt;&gt;&gt; Python 3 Interactive Shell
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onResetEnv}
            className="font-mono text-xs px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-700 border border-slate-600 text-slate-200"
          >
            Reset RAM
          </button>
          <button
            type="button"
            onClick={onClearLogs}
            className="font-mono text-xs px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-700 border border-slate-600 text-slate-200"
          >
            Xóa
          </button>
          <button
            type="button"
            onClick={onClose}
            className="font-mono text-xs px-2.5 py-1 rounded bg-slate-900 hover:bg-red-950 border border-red-500/70 text-red-300"
          >
            Đóng (Esc)
          </button>
        </div>
      </div>

      {/* Live RAM Bar */}
      <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center gap-1.5 font-mono text-sm">
        <span className="text-slate-400 font-bold">RAM:</span>
        {envKeys.length === 0 ? (
          <span className="text-slate-500">(trống)</span>
        ) : (
          envKeys.map((k) => (
            <span
              key={k}
              className="bg-slate-800 border border-blue-500/60 text-blue-100 px-2 py-0.5 rounded font-bold"
            >
              {k} = {pyRepr(env[k])}{' '}
              <span className="text-blue-300 font-normal text-xs">({env[k].t})</span>
            </span>
          ))
        )}
      </div>

      {/* Quick Snippets */}
      <div className="px-4 py-2 bg-[#0F172A] border-b border-slate-800 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() =>
            onRunLines(
              ['pi = 3.14159', 'r = 12', 'chu_vi = 2 * pi * r', 'dien_tich = pi * r * r', 'print(chu_vi, dien_tich)'],
              true
            )
          }
          className="font-mono text-xs px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600"
        >
          Hình tròn r=12
        </button>
        <button
          type="button"
          onClick={() => onRunLines(['n = 5', 'type(n)', 'print(n)'])}
          className="font-mono text-xs px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600"
        >
          type(n)
        </button>
        <button
          type="button"
          onClick={() => onRunLines(['14 / 4', '14 // 4', '14 % 4'])}
          className="font-mono text-xs px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600"
        >
          14/4; //; %
        </button>
        <button
          type="button"
          onClick={() => onRunLines(['4 ** 2 ** 3'])}
          className="font-mono text-xs px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600"
        >
          4**2**3
        </button>
        <button
          type="button"
          onClick={() => onRunLines(['(13 + 45 ** 2)(30 // 12 - 5 / 2)'])}
          className="font-mono text-xs px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600"
        >
          Lỗi TypeError
        </button>
      </div>

      {/* Console Output */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 font-mono text-[17px] leading-relaxed space-y-2.5">
        <div className="text-slate-400 text-sm italic">
          Python 3.x Classroom Sandbox (Offline) — Enter để chạy, Lên/Xuống xem lịch sử.
        </div>
        {logs.map((entry) =>
          entry.kind === 'sys' ? (
            <div key={entry.id} className="text-slate-400 text-sm italic">
              {entry.text}
            </div>
          ) : (
            <div key={entry.id}>
              <div className="text-slate-50 font-bold">
                <span className="text-blue-300 mr-1.5 select-none">&gt;&gt;&gt;</span>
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

      {/* Command Prompt Input */}
      <div className="px-4 py-3 bg-slate-800 border-t border-slate-700 flex items-center gap-2">
        <span className="font-mono font-extrabold text-lg text-blue-300 select-none">&gt;&gt;&gt;</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          spellCheck={false}
          placeholder="Nhập lệnh Python (ví dụ: r = 12; 2 * 3.14159 * r)..."
          className="flex-1 min-w-0 font-mono text-[17px] bg-[#0F172A] text-white border border-slate-600 focus:border-blue-400 rounded-lg px-3 py-2 outline-none"
        />
        <button
          type="button"
          onClick={handleSubmit}
          className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-sm font-bold"
        >
          Chạy
        </button>
      </div>
    </motion.aside>
  );
}
