"use client";

import { useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";

/**
 * Scroll-linked offset for subtle parallax. Returns a ref to attach to the tracked
 * element and a `y` motion value moving between +distance and -distance while it
 * crosses the viewport. Disabled (always 0) for reduced-motion users.
 */
export function useScrollAnimation<T extends HTMLElement = HTMLDivElement>(distance = 40): {
  ref: React.RefObject<T | null>;
  y: MotionValue<number>;
  progress: MotionValue<number>;
} {
  const ref = useRef<T>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [distance, -distance]);
  return { ref, y, progress: scrollYProgress };
}
