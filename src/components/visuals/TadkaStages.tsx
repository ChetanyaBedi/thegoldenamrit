"use client";

import { AnimatePresence, motion } from "framer-motion";

/**
 * Top-down kadhai that changes with the active cooking step:
 * 0 heat the ghee · 1 seeds crackle · 2 the pinch of hing · 3 the dish transforms.
 */
const SEEDS = [
  [190, 200], [220, 176], [256, 214], [292, 186], [318, 226], [236, 248], [276, 266], [204, 272],
  [312, 280], [262, 160], [178, 240], [336, 196],
];

export function TadkaStages({ stage }: { stage: number }) {
  return (
    <svg viewBox="0 0 520 520" className="h-full w-full" role="img" aria-label="Overhead view of a kadhai as the tadka progresses">
      <defs>
        <radialGradient id="ts-ghee" cx="0.45" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#F6CF6C" />
          <stop offset="1" stopColor="#B6741D" />
        </radialGradient>
        <radialGradient id="ts-dal" cx="0.45" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#F0BC4B" />
          <stop offset="1" stopColor="#B9781F" />
        </radialGradient>
        <radialGradient id="ts-iron" cx="0.5" cy="0.45" r="0.6">
          <stop offset="0.7" stopColor="#24201C" />
          <stop offset="1" stopColor="#0B0908" />
        </radialGradient>
        <filter id="ts-blur">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>

      <circle cx="260" cy="260" r="250" fill="#C9A24A" opacity="0.06" />
      <circle cx="260" cy="270" r="210" fill="#000" opacity="0.35" />
      <rect x="22" y="246" width="40" height="28" rx="14" fill="#1A1614" />
      <rect x="458" y="246" width="40" height="28" rx="14" fill="#1A1614" />
      <circle cx="260" cy="260" r="210" fill="url(#ts-iron)" />
      <circle cx="260" cy="260" r="210" fill="none" stroke="#E4C97F" strokeOpacity="0.25" strokeWidth="2" />

      <AnimatePresence mode="wait">
        <motion.g key={stage >= 3 ? "dal" : "ghee"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
          <circle cx="260" cy="260" r={stage >= 3 ? 170 : 118} fill={stage >= 3 ? "url(#ts-dal)" : "url(#ts-ghee)"} />
        </motion.g>
      </AnimatePresence>

      {/* shimmer — the ghee is hot */}
      <motion.ellipse cx="230" cy="228" rx="54" ry="14" fill="#FFF3C9" animate={{ opacity: stage === 0 ? [0.2, 0.55, 0.2] : 0.15 }} transition={{ duration: 2.4, repeat: Infinity }} />

      {/* seeds */}
      {SEEDS.map(([x, y], i) => (
        <motion.ellipse
          key={i}
          cx={x}
          cy={y}
          rx="7"
          ry="2.6"
          fill="#4A2F18"
          initial={false}
          animate={{
            opacity: stage >= 1 ? 1 : 0,
            rotate: stage === 1 || stage === 2 ? [0, 25, -15, 0] : (i * 40) % 180,
          }}
          transition={{ duration: 0.6, repeat: stage === 1 ? Infinity : 0, delay: i * 0.03 }}
          style={{ transformOrigin: `${x}px ${y}px` }}
        />
      ))}

      {/* pinch of hing */}
      <AnimatePresence>
        {stage === 2 && (
          <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={{ transformOrigin: "262px 238px" }}>
            {Array.from({ length: 26 }, (_, i) => {
              const a = (i / 26) * Math.PI * 2;
              const r = 6 + (i % 5) * 5;
              return <circle key={i} cx={262 + Math.cos(a) * r} cy={238 + Math.sin(a) * r} r={1.6 + (i % 3) * 0.6} fill="#F2E3B3" />;
            })}
            <motion.circle cx="262" cy="238" r="20" fill="none" stroke="#FFF3C9" strokeWidth="1.5" animate={{ r: [20, 90], opacity: [0.9, 0] }} transition={{ duration: 1.6, repeat: Infinity }} />
          </motion.g>
        )}
      </AnimatePresence>

      {/* coriander & steam when the dish is done */}
      <AnimatePresence>
        {stage >= 3 && (
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {[[214, 214], [300, 236], [246, 300], [320, 304], [190, 286], [276, 196]].map(([x, y], i) => (
              <g key={i} fill="#4E7A3A" transform={`translate(${x} ${y})`}>
                <circle cx="-4" cy="0" r="5" />
                <circle cx="4" cy="-1" r="4.6" />
                <circle cx="0" cy="-6" r="4.4" />
              </g>
            ))}
            <motion.circle cx="260" cy="250" r="90" fill="#FFF8E9" filter="url(#ts-blur)" animate={{ opacity: [0.05, 0.22, 0.05] }} transition={{ duration: 3.2, repeat: Infinity }} />
          </motion.g>
        )}
      </AnimatePresence>
    </svg>
  );
}
