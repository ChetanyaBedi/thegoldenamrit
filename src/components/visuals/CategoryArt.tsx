import type { CategoryArt as ArtKey } from "@/types/category";
import { cn, seeded } from "@/lib/utils";

/**
 * Editorial still-life illustrations per category, used until category photography is
 * uploaded in /admin/categories. Composed on a 600×600 canvas and rendered with
 * `slice` so they crop gracefully into square cards and wide banners.
 */

const Frame = ({ id, from, to, children, className, label }: { id: string; from: string; to: string; children: React.ReactNode; className?: string; label: string }) => (
  <svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" className={cn("h-full w-full", className)} role="img" aria-label={label}>
    <defs>
      <radialGradient id={`${id}-bg`} cx="0.45" cy="0.4" r="0.8">
        <stop offset="0" stopColor={from} />
        <stop offset="1" stopColor={to} />
      </radialGradient>
      <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F1DC9E" />
        <stop offset="0.5" stopColor="#C9A24A" />
        <stop offset="1" stopColor="#7E5F1E" />
      </linearGradient>
    </defs>
    <rect width="600" height="600" fill={`url(#${id}-bg)`} />
    {children}
  </svg>
);

function Hing({ className }: { className?: string }) {
  const rand = seeded(42);
  const grains = Array.from({ length: 90 }, () => {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 112;
    return { x: 300 + Math.cos(a) * r, y: 300 + Math.sin(a) * r, r: 0.9 + rand() * 1.8, o: 0.25 + rand() * 0.5 };
  });
  return (
    <Frame id="ca-hing" from="#2E6148" to="#0E2519" className={className} label="A brass katori of hing powder with resin pieces and a spoon">
      <circle cx="300" cy="300" r="270" fill="none" stroke="#C9A24A" strokeOpacity="0.15" />
      {[[470, 140, 18], [505, 175, 13], [450, 185, 11], [110, 460, 16], [145, 490, 11], [90, 420, 9]].map(([x, y, r], i) => (
        <path key={i} d={`M${x - r} ${y} q${r * 0.2} ${-r * 1.1} ${r} ${-r} q${r * 0.9} ${r * 0.2} ${r} ${r * 0.9} q${-r * 0.3} ${r} ${-r} ${r} q${-r * 0.7} 0 ${-r} ${-r * 0.9}z`} fill="#6B4022" />
      ))}
      <circle cx="300" cy="314" r="146" fill="#05100A" opacity="0.45" />
      <circle cx="300" cy="300" r="146" fill="url(#ca-hing-brass)" />
      <circle cx="300" cy="300" r="128" fill="#8E6D25" />
      <circle cx="300" cy="302" r="121" fill="#F3E6BE" />
      {grains.map((g, i) => (
        <circle key={i} cx={g.x} cy={g.y + 2} r={g.r} fill="#B89A55" opacity={g.o} />
      ))}
      <g transform="rotate(-32 440 470)">
        <rect x="390" y="464" width="190" height="10" rx="5" fill="url(#ca-hing-brass)" />
        <ellipse cx="382" cy="469" rx="36" ry="21" fill="url(#ca-hing-brass)" />
        <path d="M364 471 Q382 453 400 471 Q382 478 364 471Z" fill="#F6EAC4" />
      </g>
    </Frame>
  );
}

function Spices({ className }: { className?: string }) {
  const bowls: [number, number, number, string][] = [
    [190, 190, 92, "#E3A81A"],
    [410, 180, 84, "#B3261E"],
    [300, 330, 96, "#6B3E22"],
    [150, 430, 78, "#A88B4A"],
    [450, 420, 82, "#9A4A2A"],
  ];
  return (
    <Frame id="ca-sp" from="#3A2016" to="#1A0F0A" className={className} label="Brass bowls of turmeric, red chilli, garam masala, coriander and chaat masala">
      {bowls.map(([x, y, r, c], i) => {
        const rand = seeded(i + 7);
        return (
          <g key={i}>
            <circle cx={x} cy={y + 10} r={r} fill="#000" opacity="0.4" />
            <circle cx={x} cy={y} r={r} fill="url(#ca-sp-brass)" />
            <circle cx={x} cy={y} r={r - 12} fill="#7E5F1E" />
            <circle cx={x} cy={y + 2} r={r - 16} fill={c} />
            {Array.from({ length: 26 }, (_, k) => {
              const a = rand() * Math.PI * 2;
              const d = Math.sqrt(rand()) * (r - 22);
              return <circle key={k} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d} r={1 + rand() * 1.6} fill="#000" opacity="0.12" />;
            })}
            <ellipse cx={x - r * 0.25} cy={y - r * 0.3} rx={r * 0.35} ry={r * 0.14} fill="#fff" opacity="0.14" />
          </g>
        );
      })}
      {[[545, 300], [60, 300], [300, 560], [300, 40]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="14" ry="6" fill="#A5281B" transform={`rotate(${i * 50} ${x} ${y})`} />
      ))}
    </Frame>
  );
}

function Oils({ className }: { className?: string }) {
  const bottles: [number, number, string][] = [
    [175, 0.82, "#D9B35A"],
    [300, 1, "#C99A1E"],
    [425, 0.82, "#B8862B"],
  ];
  return (
    <Frame id="ca-oil" from="#7A5316" to="#2A1A06" className={className} label="Three glass bottles of golden cooking oil in warm light">
      <circle cx="300" cy="250" r="230" fill="#F2CB78" opacity="0.12" />
      <rect x="0" y="470" width="600" height="130" fill="#1A1004" opacity="0.6" />
      {bottles.map(([x, s, c], i) => (
        <g key={i} transform={`translate(${x} 470) scale(${s}) translate(-70 -330)`}>
          <ellipse cx="70" cy="332" rx="78" ry="10" fill="#000" opacity="0.35" />
          <path d="M52 30 V70 Q52 96 22 112 Q2 124 2 160 V312 Q2 330 20 330 H120 Q138 330 138 312 V160 Q138 124 118 112 Q88 96 88 70 V30 Z" fill="#fff" opacity="0.16" />
          <path d="M2 150 H138 V312 Q138 330 120 330 H20 Q2 330 2 312 Z" fill={c} opacity="0.95" />
          <path d="M52 30 V70 Q52 96 22 112 Q2 124 2 160 V312 Q2 330 20 330 H120 Q138 330 138 312 V160 Q138 124 118 112 Q88 96 88 70 V30 Z" fill="none" stroke="#FFF3C9" strokeOpacity="0.6" strokeWidth="2.5" />
          <rect x="16" y="150" width="10" height="160" rx="5" fill="#fff" opacity="0.35" />
          <rect x="2" y="196" width="136" height="86" fill="#183B2B" />
          <rect x="8" y="202" width="124" height="74" fill="none" stroke="#C9A24A" strokeOpacity="0.8" />
          <rect x="46" y="0" width="48" height="34" rx="5" fill="url(#ca-oil-brass)" />
        </g>
      ))}
      <path d="M520 120 c10 16 16 24 16 32 a16 16 0 0 1 -32 0 c0 -8 6 -16 16 -32Z" fill="#F2CB78" />
    </Frame>
  );
}

function WholeSpices({ className }: { className?: string }) {
  const rand = seeded(99);
  const items = Array.from({ length: 38 }, (_, i) => ({ x: 40 + rand() * 520, y: 40 + rand() * 520, r: rand() * 360, k: i % 5 }));
  return (
    <Frame id="ca-ws" from="#3E4A30" to="#141A10" className={className} label="Scattered star anise, cinnamon, cardamom, cloves and peppercorns">
      {items.map((it, i) => {
        const t = `translate(${it.x} ${it.y}) rotate(${it.r})`;
        switch (it.k) {
          case 0:
            return (
              <g key={i} transform={t} fill="#5C3A24">
                {Array.from({ length: 8 }, (_, j) => (
                  <path key={j} d="M0 0 L5 -22 Q0 -26 -5 -22 Z" transform={`rotate(${j * 45})`} />
                ))}
                <circle r="4" fill="#3E2614" />
              </g>
            );
          case 1:
            return <rect key={i} transform={t} x="-38" y="-7" width="76" height="14" rx="6" fill="#8A4E2B" stroke="#5E321B" />;
          case 2:
            return <ellipse key={i} transform={t} rx="12" ry="6" fill="#7D8F4E" stroke="#56653A" />;
          case 3:
            return (
              <g key={i} transform={t}>
                <rect x="-1.5" y="-4" width="3" height="16" fill="#4B2E1E" />
                <circle cy="-6" r="4" fill="#4B2E1E" />
              </g>
            );
          default:
            return <circle key={i} transform={t} r="4.5" fill="#2E2621" stroke="#000" strokeOpacity="0.3" />;
        }
      })}
    </Frame>
  );
}

function Essentials({ className }: { className?: string }) {
  const piles: [number, number, string][] = [
    [160, 180, "#8A6E46"],
    [330, 150, "#3B2A22"],
    [470, 260, "#9AA05B"],
    [250, 330, "#C9A04A"],
    [130, 430, "#1E1A18"],
    [400, 450, "#EDE1C0"],
  ];
  return (
    <Frame id="ca-es" from="#596647" to="#1F2618" className={className} label="Brass spoons heaped with cumin, mustard, fennel, fenugreek, nigella and sesame seeds">
      {piles.map(([x, y, c], i) => {
        const rand = seeded(i + 31);
        return (
          <g key={i} transform={`rotate(${(i % 3) * 25 - 25} ${x} ${y})`}>
            <rect x={x + 40} y={y - 5} width="110" height="10" rx="5" fill="url(#ca-es-brass)" />
            <ellipse cx={x} cy={y + 6} rx="56" ry="36" fill="#000" opacity="0.35" />
            <ellipse cx={x} cy={y} rx="56" ry="36" fill="url(#ca-es-brass)" />
            {Array.from({ length: 70 }, (_, k) => {
              const a = rand() * Math.PI * 2;
              const d = Math.sqrt(rand());
              const px = x + Math.cos(a) * d * 44;
              const py = y + Math.sin(a) * d * 26;
              return <ellipse key={k} cx={px} cy={py} rx="3.4" ry="1.6" fill={c} stroke="#000" strokeOpacity="0.2" strokeWidth="0.4" transform={`rotate(${rand() * 180} ${px} ${py})`} />;
            })}
          </g>
        );
      })}
    </Frame>
  );
}

function Combos({ className }: { className?: string }) {
  return (
    <Frame id="ca-cb" from="#24503B" to="#0B1F15" className={className} label="A forest-green gift box tied with a gold ribbon">
      <circle cx="300" cy="300" r="250" fill="#C9A24A" opacity="0.07" />
      <ellipse cx="300" cy="470" rx="200" ry="22" fill="#000" opacity="0.35" />
      <rect x="140" y="250" width="320" height="220" fill="#183B2B" stroke="#0E2519" />
      <rect x="126" y="212" width="348" height="56" fill="#24503B" />
      <rect x="284" y="212" width="32" height="258" fill="url(#ca-cb-brass)" />
      <rect x="126" y="230" width="348" height="18" fill="url(#ca-cb-brass)" />
      <path d="M300 212 C260 150 210 172 248 202 C264 212 288 214 300 212Z" fill="url(#ca-cb-brass)" />
      <path d="M300 212 C340 150 390 172 352 202 C336 212 312 214 300 212Z" fill="url(#ca-cb-brass)" />
      <circle cx="300" cy="208" r="11" fill="#C9A24A" />
      <g transform="translate(470 330) rotate(12)">
        <rect x="-38" y="-24" width="76" height="48" rx="4" fill="#FFF8E9" />
        <circle cx="-26" cy="0" r="4" fill="none" stroke="#C9A24A" />
        <text x="6" y="4" textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontSize="13" fontStyle="italic" fill="#183B2B">
          for you
        </text>
      </g>
    </Frame>
  );
}

const ART: Record<ArtKey, (p: { className?: string }) => React.JSX.Element> = {
  hing: Hing,
  spices: Spices,
  oils: Oils,
  "whole-spices": WholeSpices,
  essentials: Essentials,
  combos: Combos,
};

export function CategoryArt({ art, className }: { art: ArtKey; className?: string }) {
  const Component = ART[art] ?? Hing;
  return <Component className={className} />;
}
