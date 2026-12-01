"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/** Global motion settings: honour the OS "reduce motion" preference and a shared easing. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </MotionConfig>
  );
}
