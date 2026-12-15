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
      className="mt-3 min-h-screen lg:mt-5"
      initial={motionState.navigated ? { opacity: 0, y: 10 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
}
