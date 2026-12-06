import { motion } from 'framer-motion';
import { DECK_CONFIG, getSpringTransition, getTweenTransition } from '../../config/deckConfig';

interface CircleCompareGraphicProps {
  radius: number;
  pi: number;
  isChanged: boolean;
}

export function CircleCompareGraphic({ radius, pi, isChanged }: CircleCompareGraphicProps) {
  const anim = DECK_CONFIG.enableVisualAnimations;
  const ghostR = 88;
  const svgR = isChanged ? 156 : ghostR;
  const cx = 260;
  const cy = 200;
  const circum = (2 * pi * radius).toFixed(2);
  const area = (pi * radius * radius).toFixed(2);

  return (
    <div className="flex flex-col items-center justify-center gap-6 w-full">
      <svg
        viewBox="0 0 520 400"
        className="w-full max-w-[520px] h-auto select-none"
        role="img"
        aria-label={`Hình tròn bán kính r = ${radius}`}
      >
        <line x1="36" y1={cy} x2="484" y2={cy} stroke="#E2E8F0" strokeWidth="2" strokeDasharray="6 6" />
        <line x1={cx} y1="20" x2={cx} y2="380" stroke="#E2E8F0" strokeWidth="2" strokeDasharray="6 6" />

        {/* Layer 1: Area fill expanding from center */}
        <motion.circle
          cx={cx}
          cy={cy}
          r={svgR}
          initial={false}
          animate={{ r: svgR }}
          transition={getSpringTransition()}
          fill="#DBEAFE"
          fillOpacity="0.85"
        />

        {/* Ghost concentric dashed ring of r = 5 when expanded to r = 12 */}
        {isChanged && (
          <circle
            cx={cx}
            cy={cy}
            r={ghostR}
            fill="none"
            stroke="#64748B"
            strokeWidth="3"
            strokeDasharray="8 6"
            opacity="0.7"
          />
        )}

        {/* Layer 2: Circumference stroke (chu_vi) with draw-in animation */}
        <motion.circle
          key={`ring-${radius}`}
          cx={cx}
          cy={cy}
          r={svgR}
          pathLength={100}
          strokeDasharray={100}
          fill="none"
          stroke="#1D4ED8"
          strokeWidth="6"
          strokeLinecap="round"
          initial={{ strokeDashoffset: anim ? 100 : 0 }}
          animate={{ strokeDashoffset: 0 }}
          transition={getTweenTransition(0.55)}
        />

        {/* Layer 3: Radius segment + non-overlapping white label box */}
        <motion.line
          x1={cx}
          y1={cy}
          x2={cx + svgR}
          y2={cy}
          initial={false}
          animate={{ x2: cx + svgR }}
          transition={getSpringTransition()}
          stroke="#B45309"
          strokeWidth="6"
          strokeLinecap="round"
        />

        <circle cx={cx} cy={cy} r="7" fill="#0F172A" />
        <text
          x={cx - 18}
          y={cy + 34}
          fontFamily="'Be Vietnam Pro', Arial, sans-serif"
          fontSize="26"
          fontWeight="800"
          fill="#0F172A"
        >
          O
        </text>

        <motion.circle
          cx={cx + svgR}
          cy={cy}
          r="8"
          fill="#B45309"
          initial={false}
          animate={{ cx: cx + svgR }}
          transition={getSpringTransition()}
        />

        <motion.g
          animate={{ x: cx + svgR / 2 - 66 }}
          transition={getSpringTransition()}
        >
          <rect
            x="0"
            y={cy - 76}
            width="132"
            height="54"
            rx="12"
            fill="#FFFFFF"
            stroke="#B45309"
            strokeWidth="2.5"
          />
          <text
            x="66"
            y={cy - 36}
            textAnchor="middle"
            fontFamily="'JetBrains Mono', Consolas, monospace"
            fontWeight="800"
            fontSize="34"
            fill="#0F172A"
          >
            r = {radius}
          </text>
        </motion.g>
      </svg>

      {/* Circumference (blue ring accent) & Area (light blue fill accent) >= 50px */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 text-center">
        <div className="bg-white border-4 border-blue-700 rounded-xl px-4 py-3">
          <div className="font-mono text-[26px] md:text-[50px] leading-tight font-extrabold text-blue-700 tabular-nums">
            C = {circum}
          </div>
        </div>
        <div className="bg-blue-100 border-2 border-blue-300 rounded-xl px-4 py-3">
          <div className="font-mono text-[26px] md:text-[50px] leading-tight font-extrabold text-slate-900 tabular-nums">
            S = {area}
          </div>
        </div>
      </div>
    </div>
  );
}
