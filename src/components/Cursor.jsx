import { useEffect, useRef } from "react";
import { gsap, useAnimatedPointer } from "../lib/gsap";
import { MARK_SKILLS } from "../lib/brands";
import { BrandMark } from "./BrandIcons";

/** Trail marks, recycled, so also the cap. */
const TRAIL = MARK_SKILLS.length;
/** Pointer travel in px between marks. */
const STEP = 74;

/* Slots get their skill once at module load, so emitting a mark never touches React
   state. The order is fixed: a Math.random() here would deal a different hand in Node
   than in the browser and break hydration. The shuffle happens over slot indices in
   the effect instead. */
const TRAIL_SKILLS = MARK_SKILLS;

const shuffledSlots = (n) => {
  const out = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/** A trailing ring that swells over anything clickable. Mouse only; touch and reduced-motion users never render it. */
export default function Cursor() {
  const ring = useRef(null);
  const dot = useRef(null);
  const trail = useRef([]);
  // Nothing renders until there is a pointer, keeping 24 brand marks' path data
  // out of the prerendered HTML and touch DOMs.
  const on = useAnimatedPointer();

  /* Keyed on `on`, not []: until then this renders null and every ref is null. */
  useEffect(() => {
    if (!on) return;

    const ctx = gsap.context(() => {
      gsap.set([ring.current, dot.current, ...trail.current], {
        xPercent: -50,
        yPercent: -50,
        opacity: 0,
      });

      const ringX = gsap.quickTo(ring.current, "x", {
        duration: 0.45,
        ease: "power3",
      });
      const ringY = gsap.quickTo(ring.current, "y", {
        duration: 0.45,
        ease: "power3",
      });
      const dotX = gsap.quickTo(dot.current, "x", {
        duration: 0.1,
        ease: "power2",
      });
      const dotY = gsap.quickTo(dot.current, "y", {
        duration: 0.1,
        ease: "power2",
      });

      let shown = false;
      let wasInteractive = false;

      /* Shed by distance, not time: a stationary pointer emits nothing and a flick leaves a longer tail. */
      let lastX = null;
      let lastY = null;
      let travelled = 0;
      const order = shuffledSlots(TRAIL);
      let slot = 0;

      const shed = (x, y) => {
        const el = trail.current[order[slot]];
        slot = (slot + 1) % TRAIL;
        if (!el) return;

        gsap.killTweensOf(el);
        gsap.set(el, {
          x,
          y,
          opacity: 1,
          scale: 0.45,
          rotate: gsap.utils.random(-35, 35),
        });
        gsap.to(el, {
          x: x + gsap.utils.random(-52, 52),
          y: y + gsap.utils.random(46, 104),
          rotate: `+=${gsap.utils.random(-140, 140)}`,
          scale: gsap.utils.random(0.85, 1.15),
          opacity: 0,
          duration: gsap.utils.random(0.9, 1.5),
          ease: "power2.out",
        });
      };
      // Difference blending keeps the ring readable on light and dark; only scale changes.
      const scaleTo = gsap.quickTo(ring.current, "scale", {
        duration: 0.4,
        ease: "power3.out",
      });

      const onMove = (e) => {
        if (!shown) {
          shown = true;
          gsap.to([ring.current, dot.current], {
            opacity: 1,
            duration: 0.4,
          });
        }
        ringX(e.clientX);
        ringY(e.clientY);
        dotX(e.clientX);
        dotY(e.clientY);

        if (lastX !== null) {
          travelled += Math.hypot(e.clientX - lastX, e.clientY - lastY);
        }
        lastX = e.clientX;
        lastY = e.clientY;
        if (travelled >= STEP) {
          travelled = 0;
          shed(e.clientX, e.clientY);
        }

        // Re-target the tween only on an actual enter/leave, not on every mousemove.
        const interactive = !!e.target.closest?.(
          "a, button, [role='button'], input, textarea",
        );
        if (interactive !== wasInteractive) {
          wasInteractive = interactive;
          scaleTo(interactive ? 2.1 : 1);
        }
      };

      const onLeave = () =>
        gsap.to([ring.current, dot.current], { opacity: 0, duration: 0.25 });

      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);

      return () => {
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerleave", onLeave);
      };
    });

    return () => ctx.revert();
  }, [on]);

  if (!on) return null;

  return (
    <>
      <span
        ref={ring}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[999] block h-8 w-8 rounded-full border border-paper/60 mix-blend-difference"
      />
      <span
        ref={dot}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[999] block h-1.5 w-1.5 rounded-full bg-blood"
      />

      {TRAIL_SKILLS.map((skill, i) => (
        <span
          key={skill}
          ref={(el) => (trail.current[i] = el)}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[998] block opacity-0"
        >
          <BrandMark skill={skill} size={27} brandColor />
        </span>
      ))}
    </>
  );
}
