/**
 * True once the visitor has navigated inside the site (set by app/template.tsx).
 * The first page load is not animated so the server-rendered HTML is visible
 * straight away; later navigations fade in.
 */
export const motionState = { navigated: false };
