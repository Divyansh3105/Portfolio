import { useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Backgrounded tabs suspend rAF; after a long stall GSAP's lag smoothing can
// skip a transform tween's render even though it reports complete.
gsap.ticker.lagSmoothing(0);

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      // Snap anything left stale by the stall to its real state now.
      gsap.ticker.tick();
    }
  });
}

/** True when the visitor has asked the OS to tone motion down. */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** True for mouse/trackpad pointers. */
export const hasFinePointer = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(pointer: fine)").matches;

const subscribePointer = (onChange) => {
  const queries = [
    window.matchMedia("(pointer: fine)"),
    window.matchMedia("(prefers-reduced-motion: reduce)"),
  ];
  queries.forEach((q) => q.addEventListener("change", onChange));
  return () =>
    queries.forEach((q) => q.removeEventListener("change", onChange));
};

/**
 * A real pointer and motion is welcome: gates every cursor-driven effect.
 * A hook because pages are prerendered; the server snapshot is false so the
 * first client render matches the HTML, then React swaps in the real answer.
 */
export const useAnimatedPointer = () =>
  useSyncExternalStore(
    subscribePointer,
    () => hasFinePointer() && !prefersReducedMotion(),
    () => false,
  );

export { gsap, ScrollTrigger };
