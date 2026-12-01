"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

/** Wraps a visual so it drifts gently against the scroll. */
export function ParallaxSection({
  children,
  distance = 40,
  className,
}: {
  children: ReactNode;
  distance?: number;
  className?: string;
}) {
  const { ref, y } = useScrollAnimation<HTMLDivElement>(distance);
  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="h-full w-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
