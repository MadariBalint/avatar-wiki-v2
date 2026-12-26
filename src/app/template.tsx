"use client";

import { motion } from "motion/react";
import { useEffect, type ReactNode } from "react";

import { motionState } from "@/lib/motion";

/** Fade-in page transition (port of the old PageTransition.jsx). */
export default function Template({ children }: { children: ReactNode }) {
  useEffect(() => {
    motionState.navigated = true;
  }, []);

  return (
    <motion.div
      id="content"
      tabIndex={-1}
      className="min-h-dvh pb-16 outline-none"
      initial={motionState.navigated ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
}
