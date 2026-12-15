"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";

function scrollToPageTop() {
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
}

/** Scrolls again after layout settles (images, fonts), like the old site. */
function resetScrollPosition() {
  scrollToPageTop();
  requestAnimationFrame(() => {
    scrollToPageTop();
    window.setTimeout(scrollToPageTop, 150);
  });
}

/** Always starts a page at the top, also when coming back from the browser's Back button. */
export default function ScrollToTop() {
  const pathname = usePathname();

  useEffect(() => {
    const { history } = window;
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    window.addEventListener("pageshow", resetScrollPosition);
    return () => {
      window.removeEventListener("pageshow", resetScrollPosition);
      history.scrollRestoration = previous;
    };
  }, []);

  useLayoutEffect(() => {
    resetScrollPosition();
  }, [pathname]);

  return null;
}
