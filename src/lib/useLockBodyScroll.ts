"use client";

import { useEffect } from "react";

/** Stops the page behind an open menu from scrolling. */
export default function useLockBodyScroll(lock: boolean) {
  useEffect(() => {
    if (!lock) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [lock]);
}
