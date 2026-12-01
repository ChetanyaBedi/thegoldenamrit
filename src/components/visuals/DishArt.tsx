import type { Recipe } from "@/data/recipes";
import { cn, seeded } from "@/lib/utils";

/**
 * Top-down plated-dish illustration (brass katori on a linen plate), generated per
 * recipe until real food photography is added to `recipe.image`.
 */
export function DishArt({ recipe, className }: { recipe: Pick<Recipe, "slug" | "art" | "title">; className?: string }) {
  const { food, foodDeep, garnish } = recipe.art;
  const id = `dish-${recipe.slug}`;
  const rand = seeded(recipe.slug.split("").reduce((a, c) => a + c.charCodeAt(0) * 31, 7));

  const points = Array.from({ length: garnish === "cumin" ? 34 : 11 }, () => {
    const a = rand() * Math.PI * 2;
    const r = 18 + Math.sqrt(rand()) * 88;
    return { x: 200 + Math.cos(a) * r, y: 200 + Math.sin(a) * r, rot: rand() * 360, s: 0.75 + rand() * 0.5 };
  });
  const plateSeeds = Array.from({ length: 9 }, () => {
    const a = rand() * Math.PI * 2;
    const r = 160 + rand() * 24;
    return { x: 200 + Math.cos(a) * r, y: 200 + Math.sin(a) * r, rot: rand() * 360 };
  });

  return (
    <svg viewBox="0 0 400 400" className={cn("h-full w-full", className)} role="img" aria-label={`Illustration of ${recipe.title}`}>
      <defs>
        <radialGradient id={`${id}-food`} cx="0.42" cy="0.38" r="0.7">
          <stop offset="0" stopColor={food} />
          <stop offset="0.75" stopColor={foodDeep} />
          <stop offset="1" stopColor={foodDeep} />
        </radialGradient>
        <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F1DC9E" />
          <stop offset="0.45" stopColor="#C9A24A" />
          <stop offset="1" stopColor="#7E5F1E" />
        </linearGradient>
        <radialGradient id={`${id}-plate`}>
          <stop offset="0.7" stopColor="#FBF3E0" />
          <stop offset="1" stopColor="#E8D9B5" />
        </radialGradient>
      </defs>

      <circle cx="200" cy="208" r="188" fill="#1F1A14" opacity="0.12" />
      <circle cx="200" cy="200" r="188" fill={`url(#${id}-plate)`} />
      <circle cx="200" cy="200" r="170" fill="none" stroke="#C9A24A" strokeOpacity="0.35" />
      {plateSeeds.map((p, i) => (
        <ellipse key={i} cx={p.x} cy={p.y} rx="4.2" ry="1.6" fill="#6B4A2E" opacity="0.7" transform={`rotate(${p.rot} ${p.x} ${p.y})`} />
      ))}

      <circle cx="200" cy="206" r="142" fill="#1F1A14" opacity="0.16" />
      <circle cx="200" cy="200" r="142" fill={`url(#${id}-brass)`} />
      <circle cx="200" cy="200" r="128" fill={`url(#${id}-food)`} />

      {/* tadka swirl */}
      <path
        d="M200 200 m-6 0 a6 6 0 1 1 12 0 a14 14 0 1 1 -26 4 a26 26 0 1 1 50 -6 a40 40 0 1 1 -76 10 a56 56 0 1 1 104 -12"
        fill="none"
        stroke={foodDeep}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.55"
      />
      {[[160, 168, 10], [236, 190, 7], [214, 248, 9], [170, 232, 6], [246, 236, 5]].map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} fill="#FFF3C9" opacity="0.38" />
      ))}

      {points.map((p, i) => {
        const t = `translate(${p.x} ${p.y}) rotate(${p.rot}) scale(${p.s})`;
        switch (garnish) {
          case "coriander":
            return (
              <g key={i} transform={t} fill="#4E7A3A">
                <circle cx="-4" cy="0" r="4.5" />
                <circle cx="4" cy="-1" r="4.2" />
                <circle cx="0" cy="-6" r="4" />
                <path d="M0 0 L0 9" stroke="#3B5E2B" strokeWidth="1.2" />
              </g>
            );
          case "curry-leaf":
            return <path key={i} transform={t} d="M-14 0 Q0 -8 14 0 Q0 8 -14 0Z" fill="#2F5A2C" />;
          case "chilli":
            return i % 2 === 0 ? (
              <path key={i} transform={t} d="M-12 0 Q0 -5 12 -1 Q2 4 -12 0Z" fill="#A3301F" />
            ) : (
              <g key={i} transform={t} fill="#4E7A3A">
                <circle cx="-3" cy="0" r="4" />
                <circle cx="3" cy="-1" r="3.6" />
              </g>
            );
          case "cumin":
            return <ellipse key={i} transform={t} rx="4.5" ry="1.6" fill="#5B3D22" />;
        }
      })}
    </svg>
  );
}
