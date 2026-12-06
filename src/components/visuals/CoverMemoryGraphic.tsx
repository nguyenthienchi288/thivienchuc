import { motion } from 'framer-motion';
import { DECK_CONFIG, getTweenTransition } from '../../config/deckConfig';

export function CoverMemoryGraphic() {
  const anim = DECK_CONFIG.enableVisualAnimations;

  return (
    <svg
      viewBox="0 0 640 500"
      className="w-full max-w-[640px] h-auto select-none"
      role="img"
      aria-label="Sơ đồ dòng chảy dữ liệu từ biến r sang chu_vi và dien_tich"
    >
      {/* Subtle Concentric Academic Rings */}
      <circle cx="480" cy="250" r="210" fill="none" stroke="#F1F5F9" strokeWidth="2.5" />
      <circle cx="480" cy="250" r="145" fill="#EFF6FF" fillOpacity="0.45" stroke="#DBEAFE" strokeWidth="2" />

      {/* Curved SVG Flow Paths */}
      <path
        d="M 218 250 C 280 250, 275 135, 342 135"
        fill="none"
        stroke="#BFDBFE"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <motion.path
        d="M 218 250 C 280 250, 275 135, 342 135"
        fill="none"
        stroke="#1D4ED8"
        strokeWidth="5"
        strokeLinecap="round"
        className={anim ? 'svg-flow' : ''}
        initial={{ opacity: anim ? 0 : 1 }}
        animate={{ opacity: 1 }}
        transition={getTweenTransition(0.45)}
      />
      <polygon points="338,125 358,135 338,145" fill="#1D4ED8" />

      <path
        d="M 218 250 C 280 250, 275 365, 342 365"
        fill="none"
        stroke="#BFDBFE"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <motion.path
        d="M 218 250 C 280 250, 275 365, 342 365"
        fill="none"
        stroke="#1D4ED8"
        strokeWidth="5"
        strokeLinecap="round"
        className={anim ? 'svg-flow' : ''}
        initial={{ opacity: anim ? 0 : 1 }}
        animate={{ opacity: 1 }}
        transition={getTweenTransition(0.45)}
      />
      <polygon points="338,355 358,365 338,375" fill="#1D4ED8" />

      {/* Gliding Signal Dots */}
      {anim && (
        <>
          <motion.circle
            cx={224}
            cy={250}
            r="7"
            fill="#1D4ED8"
            initial={{ cx: 224, cy: 250, opacity: 0 }}
            animate={{ cx: [224, 282, 336], cy: [250, 165, 135], opacity: [0, 1, 0] }}
            transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx={224}
            cy={250}
            r="7"
            fill="#1D4ED8"
            initial={{ cx: 224, cy: 250, opacity: 0 }}
            animate={{ cx: [224, 282, 336], cy: [250, 335, 365], opacity: [0, 1, 0] }}
            transition={{ duration: 2.1, delay: 0.45, repeat: Infinity, ease: 'easeInOut' }}
          />
        </>
      )}

      {/* Left Source Block: r = 12 */}
      <rect x="24" y="185" width="194" height="130" rx="20" fill="#1D4ED8" />
      <text
        x="121"
        y="265"
        textAnchor="middle"
        fontFamily="'JetBrains Mono', Consolas, monospace"
        fontSize="40"
        fontWeight="800"
        fill="#FFFFFF"
      >
        r = 12
      </text>

      {/* Right Formula Block 1: 2 * pi * r */}
      <rect x="362" y="75" width="256" height="120" rx="18" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="3.5" />
      <text
        x="490"
        y="148"
        textAnchor="middle"
        fontFamily="'JetBrains Mono', Consolas, monospace"
        fontSize="32"
        fontWeight="800"
        fill="#0F172A"
      >
        2 * pi * r
      </text>

      {/* Right Formula Block 2: pi * r * r */}
      <rect x="362" y="305" width="256" height="120" rx="18" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="3.5" />
      <text
        x="490"
        y="378"
        textAnchor="middle"
        fontFamily="'JetBrains Mono', Consolas, monospace"
        fontSize="32"
        fontWeight="800"
        fill="#0F172A"
      >
        pi * r * r
      </text>
    </svg>
  );
}
