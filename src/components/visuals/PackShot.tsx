import { Emblem } from "@/components/ui/Logo";
import type { PackContent, PackTone, Product } from "@/types/product";
import { cn, hashString, seeded } from "@/lib/utils";

/**
 * Generated packaging illustration, used until real photography is uploaded.
 * Six silhouettes (tin, jar, pouch, carton, bottle, gift box) × seven brand tones,
 * with the actual contents (powder, seeds, pods, oil…) drawn in the product's colour.
 */

type Tone = { body: string; hi: string; deep: string; ink: string; accent: string };

const TONES: Record<PackTone, Tone> = {
  forest: { body: "#183B2B", hi: "#2E6148", deep: "#0E2519", ink: "#E4C97F", accent: "#C9A24A" },
  brown: { body: "#593A25", hi: "#80573A", deep: "#3A2416", ink: "#E4C97F", accent: "#C9A24A" },
  gold: { body: "#C9A24A", hi: "#EBD592", deep: "#9C7A2E", ink: "#183B2B", accent: "#183B2B" },
  sage: { body: "#A8B59A", hi: "#C9D3BD", deep: "#7F8E70", ink: "#183B2B", accent: "#593A25" },
  terracotta: { body: "#9A4A2A", hi: "#C2683F", deep: "#6E2E1C", ink: "#F6E3C9", accent: "#E4C97F" },
  amber: { body: "#7A5316", hi: "#A97A2C", deep: "#4E340C", ink: "#F2CB78", accent: "#E4C97F" },
  ivory: { body: "#F4EAD2", hi: "#FFF8E9", deep: "#D9C9A3", ink: "#183B2B", accent: "#C9A24A" },
};

interface PackShotProps {
  product: Pick<Product, "slug" | "name" | "pack">;
  weightLabel?: string;
  className?: string;
  /** Distinguishes gradient IDs when the same product appears twice on a page. */
  idSuffix?: string;
}

function Label({ cx, top, tone, lines, weight, scale = 1 }: { cx: number; top: number; tone: Tone; lines: [string, string]; weight?: string; scale?: number }) {
  const size = (n: number) => n * scale;
  const longest = Math.max(lines[0].length, lines[1].length);
  const nameSize = size(longest > 11 ? 19 : longest > 8 ? 22 : 25);
  return (
    <g textAnchor="middle">
      <Emblem x={cx - size(16)} y={top} size={size(32)} />
      <text x={cx} y={top + size(48)} fill={tone.ink} fontFamily="Manrope, sans-serif" fontSize={size(7)} fontWeight="600" letterSpacing={size(3)}>
        THE GOLDEN AMRIT
      </text>
      <line x1={cx - size(28)} x2={cx + size(28)} y1={top + size(57)} y2={top + size(57)} stroke={tone.accent} strokeWidth="0.8" opacity="0.8" />
      <text x={cx} y={top + size(81)} fill={tone.ink} fontFamily="'Cormorant Garamond', serif" fontSize={nameSize} fontWeight="600" fontStyle="italic">
        {lines[0]}
      </text>
      <text x={cx} y={top + size(103)} fill={tone.ink} fontFamily="'Cormorant Garamond', serif" fontSize={nameSize} fontWeight="600">
        {lines[1]}
      </text>
      {weight && (
        <text x={cx} y={top + size(124)} fill={tone.ink} fontFamily="Manrope, sans-serif" fontSize={size(8.5)} fontWeight="600" letterSpacing={size(2.2)} opacity="0.85">
          {weight.toUpperCase()}
        </text>
      )}
    </g>
  );
}

/** Contents drawn inside a transparent container (x1..x2, y1..y2). */
function Contents({ kind, fill, box, seed }: { kind: PackContent; fill: string; box: [number, number, number, number]; seed: number }) {
  const [x1, y1, x2, y2] = box;
  const rand = seeded(seed);
  const within = (n: number, pad: number) =>
    Array.from({ length: n }, () => ({ x: x1 + pad + rand() * (x2 - x1 - pad * 2), y: y1 + pad + rand() * (y2 - y1 - pad * 2), r: rand() * 180 }));

  switch (kind) {
    case "powder":
      return <path d={`M${x1} ${y1 + 10} Q${(x1 + x2) / 2} ${y1 - 4} ${x2} ${y1 + 10} V${y2} H${x1} Z`} fill={fill} />;
    case "liquid":
      return <rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} fill={fill} opacity="0.92" />;
    case "seeds":
      return (
        <g>
          <rect x={x1} y={y1 + 6} width={x2 - x1} height={y2 - y1 - 6} fill={fill} opacity="0.55" />
          {within(150, 3).map((p, i) => (
            <ellipse key={i} cx={p.x} cy={p.y + 4} rx="3.6" ry="1.6" fill={fill} stroke="#000" strokeOpacity="0.18" strokeWidth="0.4" transform={`rotate(${p.r} ${p.x} ${p.y + 4})`} />
          ))}
        </g>
      );
    case "pods":
      return (
        <g>
          {within(46, 8).map((p, i) => (
            <ellipse key={i} cx={p.x} cy={p.y} rx="10" ry="5.2" fill={fill} stroke="#000" strokeOpacity="0.2" strokeWidth="0.6" transform={`rotate(${p.r} ${p.x} ${p.y})`} />
          ))}
        </g>
      );
    case "sticks":
      return (
        <g>
          {within(14, 14).map((p, i) => (
            <rect key={i} x={p.x - 5} y={p.y - 26} width="10" height="52" rx="4" fill={fill} stroke="#000" strokeOpacity="0.22" transform={`rotate(${(p.r % 50) - 25} ${p.x} ${p.y})`} />
          ))}
        </g>
      );
    case "leaves":
      return (
        <g>
          {within(26, 12).map((p, i) => (
            <path key={i} d={`M${p.x - 15} ${p.y} Q${p.x} ${p.y - 9} ${p.x + 15} ${p.y} Q${p.x} ${p.y + 9} ${p.x - 15} ${p.y}Z`} fill={fill} stroke="#000" strokeOpacity="0.15" transform={`rotate(${p.r} ${p.x} ${p.y})`} />
          ))}
        </g>
      );
    case "resin":
      return (
        <g>
          {within(16, 14).map((p, i) => {
            const r = 9 + (i % 4) * 3;
            return (
              <path
                key={i}
                d={`M${p.x - r} ${p.y} q${r * 0.3} ${-r} ${r} ${-r * 0.9} q${r * 0.8} ${r * 0.1} ${r} ${r * 0.8} q${-r * 0.2} ${r} ${-r} ${r} q${-r * 0.8} 0 ${-r} ${-r * 0.9}z`}
                fill={fill}
                opacity={0.75 + (i % 3) * 0.08}
              />
            );
          })}
        </g>
      );
    default:
      return null;
  }
}

export function PackShot({ product, weightLabel, className, idSuffix = "" }: PackShotProps) {
  const { style, tone: toneKey, content, fill, lines } = product.pack;
  const tone = TONES[toneKey] ?? TONES.forest;
  const id = `pk-${product.slug}${idSuffix}`;
  const seed = hashString(product.slug);

  return (
    <svg viewBox="0 0 400 480" className={cn("h-full w-full", className)} role="img" aria-label={`${product.name} pack illustration`}>
      <defs>
        <linearGradient id={`${id}-body`} x1="0" x2="1">
          <stop offset="0" stopColor={tone.deep} />
          <stop offset="0.38" stopColor={tone.hi} />
          <stop offset="0.62" stopColor={tone.body} />
          <stop offset="1" stopColor={tone.deep} />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" x2="1">
          <stop offset="0" stopColor="#8E6D25" />
          <stop offset="0.4" stopColor="#F1DC9E" />
          <stop offset="0.7" stopColor="#C9A24A" />
          <stop offset="1" stopColor="#7E5F1E" />
        </linearGradient>
        <radialGradient id={`${id}-shadow`}>
          <stop offset="0" stopColor="#1F1A14" stopOpacity="0.35" />
          <stop offset="1" stopColor="#1F1A14" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-glass`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.18" />
          <stop offset="0.25" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
        <clipPath id={`${id}-jarclip`}>
          <rect x="118" y="152" width="164" height="262" rx="28" />
        </clipPath>
        <clipPath id={`${id}-bottleclip`}>
          <path d="M184 120 V150 Q184 172 156 186 Q132 200 132 232 V404 Q132 424 152 424 H248 Q268 424 268 404 V232 Q268 200 244 186 Q216 172 216 150 V120 Z" />
        </clipPath>
      </defs>

      <ellipse cx="200" cy="436" rx="150" ry="18" fill={`url(#${id}-shadow)`} />

      {style === "tin" && (
        <g>
          <path d="M108 124 V410 A92 17 0 0 0 292 410 V124 Z" fill={`url(#${id}-body)`} />
          <rect x="108" y="166" width="184" height="2" fill={`url(#${id}-gold)`} />
          <rect x="108" y="372" width="184" height="2" fill={`url(#${id}-gold)`} />
          <rect x="140" y="124" width="22" height="286" fill="#fff" opacity="0.08" />
          <path d="M104 96 V124 A96 17 0 0 0 296 124 V96 Z" fill={`url(#${id}-gold)`} />
          <ellipse cx="200" cy="96" rx="96" ry="17" fill="#E9CF86" />
          <ellipse cx="200" cy="96" rx="80" ry="12" fill="none" stroke="#9C7A2E" strokeOpacity="0.45" />
          <Label cx={200} top={190} tone={tone} lines={lines} weight={weightLabel} />
        </g>
      )}

      {style === "jar" && (
        <g>
          <rect x="116" y="150" width="168" height="266" rx="30" fill="#fff" opacity="0.35" />
          <g clipPath={`url(#${id}-jarclip)`}>
            <Contents kind={content} fill={fill} box={[118, 168, 282, 414]} seed={seed} />
          </g>
          <rect x="116" y="150" width="168" height="266" rx="30" fill={`url(#${id}-glass)`} />
          <rect x="116" y="150" width="168" height="266" rx="30" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="2" />
          <rect x="116" y="242" width="168" height="126" fill={tone.body} />
          <rect x="122" y="248" width="156" height="114" fill="none" stroke={tone.accent} strokeOpacity="0.7" />
          <Label cx={200} top={253} tone={tone} lines={lines} weight={weightLabel} scale={0.82} />
          <rect x="126" y="108" width="148" height="50" rx="8" fill={`url(#${id}-gold)`} />
          {[118, 126, 134, 142, 150].map((y) => (
            <line key={y} x1="128" x2="272" y1={y} y2={y} stroke="#7E5F1E" strokeOpacity="0.25" />
          ))}
        </g>
      )}

      {style === "pouch" && (
        <g>
          <path d="M112 112 H288 L300 404 Q200 424 100 404 Z" fill={`url(#${id}-body)`} />
          <path d="M112 112 H288 V140 H112 Z" fill={tone.deep} opacity="0.55" />
          <path d="M112 112 h176" stroke={`url(#${id}-gold)`} strokeWidth="5" />
          {Array.from({ length: 22 }, (_, i) => (
            <path key={i} d={`M${112 + i * 8} 112 l4 -5 l4 5`} fill={tone.deep} />
          ))}
          <circle cx="200" cy="127" r="5" fill="#FFF8E9" opacity="0.7" />
          <path d="M150 140 L144 400" stroke="#fff" strokeOpacity="0.14" strokeWidth="18" />
          <rect x="128" y="168" width="144" height="182" fill="#FFF8E9" opacity="0.94" />
          <rect x="134" y="174" width="132" height="170" fill="none" stroke={tone.body} strokeOpacity="0.6" />
          <Label cx={200} top={184} tone={{ ...tone, ink: "#183B2B", accent: "#C9A24A" }} lines={lines} weight={weightLabel} scale={0.92} />
          {content !== "none" && <circle cx="200" cy="378" r="11" fill={fill} stroke="#FFF8E9" strokeWidth="2.5" />}
        </g>
      )}

      {style === "carton" && (
        <g>
          <path d="M282 128 L310 112 V392 L282 412 Z" fill={tone.deep} />
          <path d="M118 128 L146 112 H310 L282 128 Z" fill={tone.hi} />
          <rect x="118" y="128" width="164" height="284" fill={tone.body} />
          <rect x="118" y="128" width="164" height="284" fill={`url(#${id}-body)`} opacity="0.35" />
          <rect x="118" y="146" width="164" height="2" fill={`url(#${id}-gold)`} />
          <rect x="130" y="166" width="140" height="176" fill="#FFF8E9" />
          <rect x="136" y="172" width="128" height="164" fill="none" stroke={tone.body} strokeOpacity="0.55" />
          <Label cx={200} top={180} tone={{ ...tone, ink: "#183B2B", accent: "#C9A24A" }} lines={lines} weight={weightLabel} scale={0.9} />
          <rect x="118" y="358" width="164" height="54" fill={tone.deep} opacity="0.35" />
          <circle cx="200" cy="385" r="15" fill={fill} stroke="#FFF8E9" strokeWidth="3" />
        </g>
      )}

      {style === "bottle" && (
        <g>
          <g clipPath={`url(#${id}-bottleclip)`}>
            <rect x="120" y="110" width="160" height="320" fill="#fff" opacity="0.4" />
            <Contents kind="liquid" fill={fill} box={[120, 196, 280, 430]} seed={seed} />
            <rect x="120" y="190" width="160" height="10" fill="#fff" opacity="0.3" />
          </g>
          <path
            d="M184 120 V150 Q184 172 156 186 Q132 200 132 232 V404 Q132 424 152 424 H248 Q268 424 268 404 V232 Q268 200 244 186 Q216 172 216 150 V120 Z"
            fill={`url(#${id}-glass)`}
            stroke="#fff"
            strokeOpacity="0.65"
            strokeWidth="2"
          />
          <rect x="146" y="214" width="9" height="180" rx="4.5" fill="#fff" opacity="0.4" />
          <rect x="132" y="262" width="136" height="124" fill={tone.body} />
          <rect x="138" y="268" width="124" height="112" fill="none" stroke={tone.accent} strokeOpacity="0.75" />
          <Label cx={200} top={272} tone={tone} lines={lines} weight={weightLabel} scale={0.78} />
          <rect x="178" y="74" width="44" height="50" rx="6" fill={`url(#${id}-gold)`} />
          {[84, 92, 100, 108].map((y) => (
            <line key={y} x1="180" x2="220" y1={y} y2={y} stroke="#7E5F1E" strokeOpacity="0.3" />
          ))}
        </g>
      )}

      {style === "giftbox" && (
        <g>
          <rect x="96" y="196" width="208" height="216" fill={`url(#${id}-body)`} />
          <path d="M304 196 L330 182 V398 L304 412 Z" fill={tone.deep} />
          <rect x="86" y="166" width="228" height="42" fill={tone.hi} />
          <path d="M314 166 L338 154 V194 L314 208 Z" fill={tone.body} />
          <path d="M86 166 L110 154 H338 L314 166 Z" fill={tone.hi} opacity="0.85" />
          <rect x="188" y="166" width="24" height="246" fill={`url(#${id}-gold)`} />
          <rect x="86" y="180" width="228" height="14" fill={`url(#${id}-gold)`} />
          <path d="M200 166 C170 120 136 138 164 160 C176 168 192 168 200 166Z" fill={`url(#${id}-gold)`} />
          <path d="M200 166 C230 120 264 138 236 160 C224 168 208 168 200 166Z" fill={`url(#${id}-gold)`} />
          <circle cx="200" cy="164" r="8" fill="#C9A24A" />
          <rect x="120" y="256" width="160" height="112" fill="#FFF8E9" />
          <rect x="126" y="262" width="148" height="100" fill="none" stroke={tone.body} strokeOpacity="0.55" />
          <rect x="188" y="256" width="24" height="112" fill="#FFF8E9" />
          <Label cx={200} top={263} tone={{ ...tone, ink: "#183B2B", accent: "#C9A24A" }} lines={lines} scale={0.74} />
        </g>
      )}
    </svg>
  );
}
