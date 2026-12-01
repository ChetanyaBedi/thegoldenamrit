import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * The Golden Amrit emblem: an amrit kalash crowned with mango leaves and a single
 * golden drop, inside a beaded ring — a nod to the pinch that transforms a dish.
 */
export function Emblem({
  className,
  title,
  x,
  y,
  size,
}: {
  className?: string;
  title?: string;
  /** Position/size when nested inside another SVG. */
  x?: number;
  y?: number;
  size?: number;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      x={x}
      y={y}
      width={size}
      height={size}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <circle cx="24" cy="24" r="22.5" fill="none" stroke="#C9A24A" strokeWidth="1.1" />
      <circle cx="24" cy="24" r="19.6" fill="none" stroke="#C9A24A" strokeWidth="0.9" strokeDasharray="0.1 2.35" strokeLinecap="round" />
      {/* drop */}
      <path d="M24 7.8c1.9 3 3 4.6 3 6.2a3 3 0 0 1-6 0c0-1.6 1.1-3.2 3-6.2Z" fill="#C9A24A" />
      {/* mango leaves */}
      <path d="M24 20.2c-2.2-.2-4.3-1.3-5.4-3 2.1-.4 4.3.5 5.4 3Z" fill="#C9A24A" />
      <path d="M24 20.2c2.2-.2 4.3-1.3 5.4-3-2.1-.4-4.3.5-5.4 3Z" fill="#C9A24A" />
      {/* rim & neck */}
      <rect x="18.4" y="20.4" width="11.2" height="1.6" rx=".8" fill="#C9A24A" />
      <path d="M20.6 22.3h6.8l-.6 2.6h-5.6Z" fill="#C9A24A" />
      {/* body */}
      <path d="M17 31.2c0-4.4 3.1-6.3 7-6.3s7 1.9 7 6.3c0 4.1-3.1 6.4-7 6.4s-7-2.3-7-6.4Z" fill="#C9A24A" />
      <path d="M18.6 30.6h10.8" stroke="#183B2B" strokeOpacity=".55" strokeWidth=".7" />
      <path d="M19.6 33.2h8.8" stroke="#183B2B" strokeOpacity=".35" strokeWidth=".5" />
      {/* base */}
      <path d="M21.4 37.4h5.2l.9 1.8h-7Z" fill="#C9A24A" />
    </svg>
  );
}

interface LogoProps {
  tone?: "light" | "dark";
  className?: string;
  compact?: boolean;
}

export function Logo({ tone = "dark", className, compact = false }: LogoProps) {
  const text = tone === "light" ? "text-ivory" : "text-forest";
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-3", className)}
      aria-label="The Golden Amrit — home"
    >
      <Emblem className="h-9 w-9 shrink-0 sm:h-10 sm:w-10 transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:rotate-[8deg] md:h-11 md:w-11" />
      {!compact && (
        <span className={cn("flex flex-col leading-none", text)}>
          <span className="eyebrow text-[0.55rem] tracking-[0.5em] text-gold">The</span>
          <span className="mt-1 whitespace-nowrap font-display text-[1.12rem] font-semibold tracking-[0.11em] sm:text-[1.32rem] sm:tracking-[0.14em] md:text-[1.45rem]">
            GOLDEN AMRIT
          </span>
        </span>
      )}
    </Link>
  );
}
