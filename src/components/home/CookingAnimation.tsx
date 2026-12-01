"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";

/**
 * The hero's cinematic tadka moment, built as a layered SVG and driven by GSAP:
 * a brass spoon tips a pinch of hing into shimmering oil in an iron kadhai —
 * the oil sizzles, seeds dance, and steam blooms upward in warm light.
 *
 * This is an illustrated scene, not video. To use licensed footage instead,
 * set `siteConfig.hero.video` (see README).
 */

const SEEDS = [
  [214, 336, 18], [242, 352, -24], [268, 330, 40], [300, 360, -8], [326, 334, 62], [352, 356, 12],
  [380, 340, -40], [410, 352, 28], [236, 366, 70], [286, 344, -55], [334, 368, 35], [396, 366, -15],
  [258, 372, 5], [368, 326, 80],
] as const;

const BUBBLES = [
  [312, 342, 3.2], [330, 350, 2.4], [348, 340, 2.8], [296, 352, 2], [356, 356, 2.2], [322, 360, 1.8],
  [282, 340, 2.6], [372, 348, 2], [306, 332, 1.6], [342, 330, 1.8], [260, 356, 2.2], [390, 358, 1.8],
  [226, 348, 1.6], [414, 344, 1.6],
] as const;

const STEAM = [
  { x: 250, w: 16, d: 0 },
  { x: 290, w: 22, d: 1.1 },
  { x: 330, w: 18, d: 0.5 },
  { x: 372, w: 14, d: 1.7 },
  { x: 310, w: 26, d: 2.3 },
];

const MOTES = Array.from({ length: 16 }, (_, i) => ({
  x: 60 + ((i * 137) % 480),
  y: 120 + ((i * 89) % 380),
  r: 0.8 + (i % 4) * 0.5,
}));

const POWDER = Array.from({ length: 18 }, (_, i) => ({ dx: ((i * 7) % 11) - 5, r: 1.2 + (i % 3) * 0.7 }));

export function CookingAnimation({ className }: { className?: string }) {
  const root = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
        (c) => {
          const { reduce } = c.conditions as { motion: boolean; reduce: boolean };

          if (reduce) {
            // A composed still frame: soft steam, no movement.
            gsap.set(".steam", { opacity: 0.22 });
            gsap.set(".bubble, .powder, .ripple, .aroma", { opacity: 0 });
            return;
          }

          // Ambient loops ---------------------------------------------------------
          gsap.utils.toArray<SVGPathElement>(".steam").forEach((p, i) => {
            const d = 3.6 + i * 0.4;
            gsap
              .timeline({ repeat: -1, delay: STEAM[i]?.d ?? 0 })
              .fromTo(p, { y: 20, scaleX: 0.85, opacity: 0 }, { y: -70, scaleX: 1.35, duration: d, ease: "sine.out", transformOrigin: "50% 100%" }, 0)
              .to(p, { opacity: 0.32, duration: d * 0.35, ease: "sine.out" }, 0)
              .to(p, { opacity: 0, duration: d * 0.5, ease: "sine.in" }, d * 0.5);
          });
          gsap.to(".shimmer", { x: 26, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.8 });
          gsap.to(".flame", { scaleY: 1.18, opacity: 0.95, duration: 0.18, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: { each: 0.06, from: "random" }, transformOrigin: "50% 100%" });
          gsap.utils.toArray<SVGCircleElement>(".mote").forEach((m, i) => {
            gsap.to(m, {
              y: -40 - (i % 5) * 12,
              x: (i % 2 ? 1 : -1) * (8 + (i % 3) * 6),
              opacity: 0.85,
              duration: 5 + (i % 4),
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
              delay: i * 0.3,
            });
          });

          // The pinch — a repeating, cinematic beat --------------------------------
          gsap.set(".powder", { opacity: 0 });
          gsap.set(".bubble", { scale: 0, opacity: 0, transformOrigin: "50% 50%" });
          gsap.set(".ripple", { scale: 0.2, opacity: 0, transformOrigin: "50% 50%" });

          const tl = gsap.timeline({ repeat: -1, repeatDelay: 2.6, delay: 0.8 });
          tl.to(".spoon", { rotate: -24, duration: 1.1, ease: "power2.inOut", transformOrigin: "100% 0%" })
            .to(".mound", { scaleY: 0.35, opacity: 0.4, duration: 0.9, ease: "power1.in", transformOrigin: "50% 100%" }, "-=0.35")
            .fromTo(
              ".powder",
              { y: 0, x: 0, opacity: 0 },
              {
                y: (i: number) => 128 + (i % 4) * 4,
                x: (i: number) => POWDER[i]?.dx ?? 0,
                opacity: 1,
                duration: 0.75,
                ease: "power2.in",
                stagger: 0.045,
              },
              "<",
            )
            .to(".powder", { opacity: 0, duration: 0.15, stagger: 0.045 }, "<0.62")
            .addLabel("sizzle", "-=0.35")
            .fromTo(".ripple", { scale: 0.2, opacity: 0.9 }, { scale: 9, opacity: 0, duration: 1.4, ease: "power2.out" }, "sizzle")
            .to(".bubble", { scale: 1, opacity: 0.85, duration: 0.25, stagger: { each: 0.05, from: "center", repeat: 5, yoyo: true }, ease: "power1.out" }, "sizzle")
            .to(".seed", { y: () => gsap.utils.random(-3, 1), rotate: () => gsap.utils.random(-25, 25), duration: 0.12, repeat: 9, yoyo: true, ease: "none", stagger: 0.02 }, "sizzle")
            .to(".steam-burst", { opacity: 0.4, y: -40, scale: 1.3, duration: 1.6, ease: "power1.out", transformOrigin: "50% 100%" }, "sizzle")
            .to(".glow", { opacity: 0.85, duration: 0.6, ease: "sine.out" }, "sizzle")
            .to(".aroma", { opacity: 1, y: -6, duration: 0.8, ease: "power2.out" }, "sizzle+=0.3")
            .to(".spoon", { rotate: 0, duration: 1.1, ease: "power2.inOut" }, "sizzle+=0.4")
            .to(".mound", { scaleY: 1, opacity: 1, duration: 0.01 }, "sizzle+=1.6")
            .to(".steam-burst", { opacity: 0, y: -90, duration: 1.4, ease: "sine.in" }, "sizzle+=1.6")
            .to(".glow", { opacity: 0.55, duration: 1.4 }, "sizzle+=1.6")
            .to(".aroma", { opacity: 0, y: -12, duration: 0.8 }, "sizzle+=2.6")
            .set(".aroma", { y: 0 });

          // Pause everything when the hero scrolls out of view.
          const io = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) gsap.globalTimeline.resume();
            else gsap.globalTimeline.pause();
          });
          io.observe(el);
          return () => {
            io.disconnect();
            gsap.globalTimeline.resume();
          };
        },
      );
    }, el);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <svg
      ref={root}
      viewBox="0 0 600 600"
      className={className}
      role="img"
      aria-label="A brass spoon adds a pinch of hing to hot oil in an iron kadhai; the oil sizzles and fragrant steam rises in warm golden light."
    >
      <defs>
        <radialGradient id="ca-glow">
          <stop offset="0" stopColor="#E8B04E" stopOpacity="0.55" />
          <stop offset="0.4" stopColor="#B5701F" stopOpacity="0.2" />
          <stop offset="0.75" stopColor="#B5701F" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ca-iron" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3B342E" />
          <stop offset="0.55" stopColor="#1C1815" />
          <stop offset="1" stopColor="#0B0908" />
        </linearGradient>
        <linearGradient id="ca-iron-side" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="0.35" stopColor="#000" stopOpacity="0" />
          <stop offset="0.75" stopColor="#fff" stopOpacity="0.06" />
          <stop offset="1" stopColor="#000" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id="ca-inner" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0C0A09" />
          <stop offset="1" stopColor="#2A221C" />
        </linearGradient>
        <radialGradient id="ca-oil" cx="0.55" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#F6CF6C" />
          <stop offset="0.45" stopColor="#D99A35" />
          <stop offset="1" stopColor="#7A4510" />
        </radialGradient>
        <linearGradient id="ca-brass" x1="0" x2="1">
          <stop offset="0" stopColor="#7E5F1E" />
          <stop offset="0.45" stopColor="#F1DC9E" />
          <stop offset="1" stopColor="#9C7A2E" />
        </linearGradient>
        <linearGradient id="ca-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#3D6BD6" />
          <stop offset="0.45" stopColor="#F0A63A" />
          <stop offset="1" stopColor="#FFE2A0" stopOpacity="0" />
        </linearGradient>
        <filter id="ca-blur-lg" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id="ca-blur-sm" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>

      {/* Kitchen setting: a carved arch window, light falling through */}
      <g opacity="0.5" stroke="#C9A24A" fill="none">
        <path d="M150 300 V150 Q150 64 300 40 Q450 64 450 150 V300" strokeOpacity="0.35" />
        <path d="M172 300 V158 Q172 86 300 64 Q428 86 428 158 V300" strokeOpacity="0.18" />
        <path d="M300 40 V300 M150 190 H450" strokeOpacity="0.12" />
      </g>
      <circle className="glow" cx="300" cy="360" r="300" fill="url(#ca-glow)" opacity="0.55" />

      {/* Flame */}
      <g filter="url(#ca-blur-sm)">
        {[220, 250, 280, 310, 340, 370, 400].map((x, i) => (
          <path
            key={x}
            className="flame"
            d={`M${x - 9} 528 Q${x} ${498 - (i % 3) * 6} ${x + 9} 528 Z`}
            fill="url(#ca-flame)"
            opacity="0.8"
          />
        ))}
      </g>
      <ellipse cx="300" cy="532" rx="140" ry="10" fill="#1B140F" opacity="0.8" />

      {/* Kadhai */}
      <g>
        <path d="M78 330 C 46 300, 18 344, 64 360" fill="none" stroke="#14110F" strokeWidth="10" strokeLinecap="round" />
        <path d="M522 330 C 554 300, 582 344, 536 360" fill="none" stroke="#14110F" strokeWidth="10" strokeLinecap="round" />
        <path d="M70 330 C 82 470, 196 520, 300 520 C 404 520, 518 470, 530 330 Z" fill="url(#ca-iron)" />
        <path d="M70 330 C 82 470, 196 520, 300 520 C 404 520, 518 470, 530 330 Z" fill="url(#ca-iron-side)" />
        <path d="M96 410 C 160 480, 240 500, 300 502" fill="none" stroke="#E4C97F" strokeOpacity="0.14" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="300" cy="330" rx="230" ry="70" fill="url(#ca-inner)" />
        <ellipse cx="300" cy="330" rx="230" ry="70" fill="none" stroke="#4A4038" strokeWidth="7" />
        <path d="M72 334 A230 70 0 0 0 528 334" fill="none" stroke="#E4C97F" strokeOpacity="0.4" strokeWidth="2" />
      </g>

      {/* Oil */}
      <ellipse cx="310" cy="350" rx="188" ry="46" fill="url(#ca-oil)" />
      <ellipse cx="310" cy="350" rx="188" ry="46" fill="none" stroke="#5A320B" strokeOpacity="0.5" strokeWidth="3" />
      <ellipse className="shimmer" cx="282" cy="338" rx="70" ry="9" fill="#FFF3C9" opacity="0.35" filter="url(#ca-blur-sm)" />
      <ellipse className="shimmer" cx="350" cy="362" rx="40" ry="5" fill="#FFF3C9" opacity="0.25" filter="url(#ca-blur-sm)" />

      {/* Curry leaves & cumin */}
      <path d="M214 352 Q236 336 262 344 Q238 358 214 352Z" fill="#2F5A2C" />
      <path d="M380 334 Q400 318 424 326 Q404 342 380 334Z" fill="#355F2F" />
      <path d="M402 366 Q420 356 438 362 Q422 372 402 366Z" fill="#2B5228" />
      {SEEDS.map(([x, y, r], i) => (
        <ellipse key={i} className="seed" cx={x} cy={y} rx="5.2" ry="1.9" fill="#4A2F18" transform={`rotate(${r} ${x} ${y})`} />
      ))}

      {/* Sizzle */}
      <ellipse className="ripple" cx="330" cy="346" rx="10" ry="3" fill="none" stroke="#FFE7A8" strokeWidth="1.2" />
      {BUBBLES.map(([x, y, r], i) => (
        <circle key={i} className="bubble" cx={x} cy={y} r={r} fill="#FFF3C9" fillOpacity="0.25" stroke="#FFF8E9" strokeOpacity="0.85" strokeWidth="0.9" />
      ))}

      {/* Steam */}
      <g filter="url(#ca-blur-lg)" fill="none" stroke="#FFF8E9" strokeLinecap="round">
        {STEAM.map((s, i) => (
          <path
            key={i}
            className="steam"
            d={`M${s.x} 320 C ${s.x - 26} 270, ${s.x + 26} 230, ${s.x} 180 S ${s.x - 22} 100, ${s.x + 6} 60`}
            strokeWidth={s.w}
            opacity="0"
          />
        ))}
        <path className="steam-burst" d="M330 330 C 300 280, 360 240, 326 190 S 300 120, 336 80" strokeWidth="34" opacity="0" />
      </g>

      {/* Brass spoon with a pinch of hing */}
      <g className="spoon">
        <path d="M560 112 L404 188" stroke="url(#ca-brass)" strokeWidth="7" strokeLinecap="round" />
        <ellipse cx="386" cy="196" rx="28" ry="14" fill="url(#ca-brass)" transform="rotate(-18 386 196)" />
        <ellipse cx="386" cy="193" rx="22" ry="9" fill="#6E5219" opacity="0.5" transform="rotate(-18 386 193)" />
        <path className="mound" d="M368 196 Q384 176 404 188 Q388 198 368 196Z" fill="#EAD9A6" />
      </g>
      {POWDER.map((p, i) => (
        <circle key={i} className="powder" cx={364 + (i % 3) * 2} cy={212 + (i % 2) * 2} r={p.r} fill="#F2E3B3" opacity="0" />
      ))}

      {/* Floating motes */}
      {MOTES.map((m, i) => (
        <circle key={i} className="mote" cx={m.x} cy={m.y} r={m.r} fill="#E4C97F" opacity="0.35" />
      ))}

      <text className="aroma" x="300" y="128" textAnchor="middle" fill="#E4C97F" opacity="0" fontFamily="Manrope, sans-serif" fontSize="11" fontWeight="600" letterSpacing="5">
        THE AROMA BLOOMS
      </text>
    </svg>
  );
}
