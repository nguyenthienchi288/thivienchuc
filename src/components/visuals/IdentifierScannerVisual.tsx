import { motion } from 'framer-motion';
import { validateIdentifier } from '../../engine/identifierValidator';
import { getSpringTransition } from '../../config/deckConfig';

interface IdentifierScannerVisualProps {
  value: string;
  compact?: boolean;
  revealStatus?: boolean;
}

export function IdentifierScannerVisual({
  value,
  compact = false,
  revealStatus = true
}: IdentifierScannerVisualProps) {
  const trimmed = value.trim();
  const res = validateIdentifier(value);
  const chars = Array.from(trimmed);

  function getStatusLabel(): string {
    if (!revealStatus) return '';
    if (res.valid) return 'Hợp lệ';
    if (res.rule === 'digit-start') return 'Đầu bằng số';
    if (res.rule === 'keyword') return 'Trùng từ khóa';
    if (res.rule === 'invalid-char') {
      if (/\s/.test(trimmed)) return 'Có dấu cách';
      const badChar = chars.find((ch) => !/^[A-Za-z0-9_]$/.test(ch));
      return badChar ? `Chứa kí tự ${badChar}` : 'Kí tự sai';
    }
    return 'Chưa nhập';
  }

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Character-by-Character Scanner Cells */}
      <div
        className={`flex flex-wrap items-center gap-2 ${
          compact ? 'justify-start' : 'justify-start'
        }`}
      >
        {chars.length === 0 ? (
          <span className="font-mono text-[26px] md:text-[50px] text-slate-400">(trống)</span>
        ) : (
          chars.map((ch, idx) => {
            const isSpace = /\s/.test(ch);
            const isDigitErr = revealStatus && res.rule === 'digit-start' && idx === 0;
            const isCharErr = revealStatus && res.rule === 'invalid-char' && !/^[A-Za-z0-9_]$/.test(ch);
            const isKwErr = revealStatus && res.rule === 'keyword';
            const isErr = isDigitErr || isCharErr || isKwErr;
            const isOk = revealStatus && res.valid;

            return (
              <motion.span
                key={`${idx}-${ch}`}
                layout
                transition={getSpringTransition()}
                className={`inline-flex items-center justify-center font-mono font-extrabold border-2 rounded-xl leading-none ${
                  compact
                    ? 'min-w-[46px] h-[64px] px-2 text-[28px] md:text-[52px]'
                    : 'min-w-[54px] h-[72px] px-2.5 text-[28px] md:text-[52px]'
                } ${
                  isErr
                    ? 'bg-red-100 border-red-700 text-red-800'
                    : isOk
                      ? 'bg-emerald-50 border-emerald-700 text-emerald-800'
                      : 'bg-white border-slate-300 text-slate-900'
                }`}
              >
                {isSpace ? (
                  <svg viewBox="0 0 36 24" className="w-8 h-6" aria-label="Dấu cách">
                    <path
                      d="M4 6 L4 18 L32 18 L32 6"
                      fill="none"
                      stroke={isErr ? '#B91C1C' : '#64748B'}
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                ) : (
                  ch
                )}
              </motion.span>
            );
          })
        )}

        {/* Geometric Status Icon (Checkmark or Padlock) */}
        {revealStatus && res.valid && (
          <svg viewBox="0 0 40 40" className="w-11 h-11 shrink-0 ml-1" aria-hidden="true">
            <circle cx="20" cy="20" r="18" fill="#047857" />
            <path
              d="M11 20 L18 27 L29 14"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}

        {revealStatus && res.rule === 'keyword' && (
          <svg viewBox="0 0 40 40" className="w-11 h-11 shrink-0 ml-1" aria-hidden="true">
            <rect x="7" y="18" width="26" height="18" rx="4" fill="#B91C1C" />
            <path
              d="M13 18 V12 A7 7 0 0 1 27 12 V18"
              fill="none"
              stroke="#B91C1C"
              strokeWidth="3.5"
            />
          </svg>
        )}
      </div>

      {/* Concise Verdict >= 50px */}
      {revealStatus && (
        <div
          className={`text-[26px] md:text-[50px] font-extrabold leading-tight ${
            res.valid ? 'text-emerald-700' : 'text-red-700'
          }`}
        >
          {getStatusLabel()}
        </div>
      )}
    </div>
  );
}
