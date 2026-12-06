import { motion } from 'framer-motion';
import { DECK_CONFIG, getSpringTransition, getTweenTransition } from '../../config/deckConfig';

interface CircleFlowConnectorProps {
  piText: string;
  radius: number;
  isChanged: boolean;
}

export function CircleFlowConnector({ piText, radius, isChanged }: CircleFlowConnectorProps) {
  const anim = DECK_CONFIG.enableVisualAnimations;

  const r1Cls = isChanged
    ? 'inline-flex items-center gap-1.5 px-2.5 rounded-lg bg-amber-100 text-amber-800 ring-2 ring-amber-500 font-extrabold'
    : 'inline-block px-1 font-extrabold text-slate-900';

  const piCls = isChanged
    ? 'px-1.5 rounded bg-amber-100 text-amber-800 font-bold'
    : 'font-bold text-slate-900';

  const badgeDigit = (n: number) =>
    isChanged ? (
      <motion.span
        initial={anim ? { scale: 0.4, opacity: 0 } : false}
        animate={{ scale: 1, opacity: 1 }}
        transition={getSpringTransition()}
        className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-amber-700 text-white text-[24px] font-extrabold leading-none"
      >
        {n}
      </motion.span>
    ) : null;

  return (
    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
      {/* Cách 1: Không dùng biến */}
      <div className="flex flex-col gap-4">
        <h2 className="text-[28px] md:text-[50px] font-bold text-slate-900">
          Cách 1: Không dùng biến
        </h2>

        <div className="font-mono text-[24px] md:text-[50px] font-semibold leading-[1.32] bg-slate-50 border border-slate-300 border-l-4 border-l-amber-600 rounded-2xl px-7 py-6 flex flex-col gap-5 whitespace-nowrap overflow-x-auto">
          <div>
            <div className="font-sans text-[22px] md:text-[38px] font-bold text-[#475569] leading-none mb-1.5">
              Chu vi
            </div>
            <div>
              2 * <span className={piCls}>{piText}</span> *{' '}
              <span className={r1Cls}>
                {radius}
                {badgeDigit(1)}
              </span>
            </div>
          </div>

          <div>
            <div className="font-sans text-[22px] md:text-[38px] font-bold text-[#475569] leading-none mb-1.5">
              Diện tích
            </div>
            <div>
              <span className={piCls}>{piText}</span> *{' '}
              <span className={r1Cls}>
                {radius}
                {badgeDigit(2)}
              </span>{' '}
              *{' '}
              <span className={r1Cls}>
                {radius}
                {badgeDigit(3)}
              </span>
            </div>
          </div>
        </div>

        {/* Comparison Bar */}
        <div className="flex flex-col gap-2.5">
          <div className="grid grid-cols-3 gap-3 h-3.5">
            {[1, 2, 3].map((seg) => (
              <div
                key={seg}
                className={`rounded-full transition-colors duration-250 ${
                  isChanged ? 'bg-amber-600' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
          <div
            className={`inline-block self-start px-6 py-2 rounded-xl border text-[26px] md:text-[50px] font-extrabold leading-tight ${
              isChanged
                ? 'bg-amber-100 text-amber-800 border-amber-400'
                : 'bg-slate-100 text-slate-700 border-slate-300'
            }`}
          >
            {isChanged ? 'Sửa 3 chỗ' : `r = ${radius}`}
          </div>
        </div>
      </div>

      {/* Cách 2: Dùng biến + SVG Flow Connector */}
      <div className="flex flex-col gap-4 md:border-l md:border-slate-200 md:pl-10">
        <h2 className="text-[28px] md:text-[50px] font-bold text-slate-900">
          Cách 2: Dùng biến
        </h2>

        <div className="relative font-mono text-[24px] md:text-[50px] font-semibold leading-[1.48] bg-slate-50 border border-slate-300 border-l-4 border-l-blue-700 rounded-2xl px-7 py-6 pr-28 whitespace-nowrap overflow-hidden">
          <div>pi = {piText}</div>
          <div
            className={`inline-block rounded-lg px-2 -mx-2 transition-colors ${
              isChanged ? 'bg-blue-100 ring-2 ring-blue-700 text-blue-800 font-extrabold' : ''
            }`}
          >
            r = {radius}
          </div>
          <div>
            chu_vi = 2 * pi *{' '}
            <span className={isChanged ? 'text-blue-700 font-extrabold underline decoration-4' : ''}>r</span>
          </div>
          <div>
            dien_tich = pi *{' '}
            <span className={isChanged ? 'text-blue-700 font-extrabold underline decoration-4' : ''}>r</span> *{' '}
            <span className={isChanged ? 'text-blue-700 font-extrabold underline decoration-4' : ''}>r</span>
          </div>

          {/* Right-side Curved SVG Connector from line r = 12 to chu_vi & dien_tich */}
          {isChanged && (
            <svg
              viewBox="0 0 130 290"
              className="hidden md:block absolute right-3 top-6 w-[110px] h-[270px] pointer-events-none"
              aria-hidden="true"
            >
              <motion.path
                d="M 10 92 C 95 92, 95 168, 22 168"
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="5"
                strokeLinecap="round"
                className={anim ? 'svg-flow' : ''}
                initial={{ opacity: anim ? 0 : 1 }}
                animate={{ opacity: 1 }}
                transition={getTweenTransition(0.35)}
              />
              <polygon points="26,158 8,168 26,178" fill="#1D4ED8" />

              <motion.path
                d="M 10 92 C 118 92, 118 242, 22 242"
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="5"
                strokeLinecap="round"
                className={anim ? 'svg-flow' : ''}
                initial={{ opacity: anim ? 0 : 1 }}
                animate={{ opacity: 1 }}
                transition={getTweenTransition(0.45)}
              />
              <polygon points="26,232 8,242 26,252" fill="#1D4ED8" />
            </svg>
          )}
        </div>

        {/* Comparison Bar */}
        <div className="flex flex-col gap-2.5">
          <div className="grid grid-cols-3 gap-3 h-3.5">
            <div className={`rounded-full ${isChanged ? 'bg-blue-700' : 'bg-slate-200'}`} />
            <div className="rounded-full bg-slate-100" />
            <div className="rounded-full bg-slate-100" />
          </div>
          <div
            className={`inline-block self-start px-6 py-2 rounded-xl border text-[26px] md:text-[50px] font-extrabold leading-tight ${
              isChanged
                ? 'bg-blue-50 text-blue-700 border-blue-300'
                : 'bg-slate-100 text-slate-700 border-slate-300'
            }`}
          >
            {isChanged ? 'Chỉ sửa 1 dòng' : `r = ${radius}`}
          </div>
        </div>
      </div>
    </div>
  );
}
