import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/gsap";
import { sound } from "../lib/sound";
import { skillGroups } from "../data/site";
import { BrandMark } from "./BrandIcons";
import { Spider, WebCorner } from "./WebDecor";

/**
 * Toolkit bento. Marks are grey at rest and take their own colours on hover, so
 * vendor logos never fight the palette. Entrance and float both touch `y`, which
 * is safe because the float starts only after the entrance finishes.
 */
export default function Skills() {
  const root = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduced = prefersReducedMotion();

      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top 74%", once: true },
        defaults: { ease: "power3.out" },
      });

      tl.from(".skills-head", {
        y: 26,
        opacity: 0,
        duration: 0.8,
        stagger: 0.09,
      })
        .from(
          ".skill-card",
          { y: 34, opacity: 0, duration: 0.75, stagger: 0.1 },
          "-=0.45",
        )
        // Tiles converge from every direction. Stagger is capped: two dozen tiles would otherwise run for seconds.
        .addLabel("tiles", "-=0.4")
        .from(
          ".skill-tile",
          {
            scale: 0.4,
            opacity: 0,
            // Evaluated per tile, so each arrives from its own direction.
            x: () => gsap.utils.random(-120, 120),
            y: () => gsap.utils.random(-70, 70),
            rotate: () => gsap.utils.random(-40, 40),
            duration: 0.85,
            stagger: { each: 0.03, amount: 0.85, from: "random" },
            ease: "back.out(1.4)",
          },
          "tiles",
        );

      const startAmbient = () => {
        // Own cycle per tile, so the grid never reads as one mechanical pattern.
        gsap.utils.toArray(".skill-tile").forEach((tile) => {
          gsap.to(tile, {
            y: gsap.utils.random(-7, -3),
            duration: gsap.utils.random(2.6, 3.8),
            delay: gsap.utils.random(0, 1.2),
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        });

        gsap.to(".skills-bg-web", {
          rotation: 360,
          duration: 240,
          repeat: -1,
          ease: "none",
          transformOrigin: "50% 50%",
        });
      };

      if (reduced) tl.progress(1);
      else tl.call(startAmbient);
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="skills"
      ref={root}
      className="relative overflow-hidden border-t border-ash bg-bone py-24 md:py-36"
    >
      <WebCorner
        corner="tr"
        size={300}
        className="skills-bg-web -right-12 -top-8 text-blood/12"
      />

      <div className="relative mx-auto max-w-[112rem] px-5 sm:px-8">
        <div className="mb-14 flex flex-col gap-8 md:mb-20 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="skills-head label-mono mb-7 flex items-center gap-3 text-blood">
              <Spider size={16} withDragline />
              <span>Skills</span>
              <span className="h-px w-14 bg-blood/35" />
              <span className="text-ink/60">04</span>
            </p>
            <h2 className="skills-head display-tight text-[clamp(2.6rem,8vw,7rem)]">
              What I
              <br />
              <span className="italic text-blood">reach for.</span>
            </h2>
          </div>
          <p className="skills-head max-w-sm text-[0.95rem] leading-relaxed text-graphite">
            Every tool here is one I&apos;ve built something with, in a project or
            in coursework.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {skillGroups.map((group) => (
            <div
              key={group.title}
              className="skill-card border border-ink/12 bg-paper/60 p-5 sm:p-6"
            >
              <p className="label-mono mb-5 flex items-center justify-between text-ink/60">
                <span>{group.title}</span>
                <span className="tabular-nums text-ink/60">
                  {String(group.items.length).padStart(2, "0")}
                </span>
              </p>

              <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-3">
                {group.items.map((skill) => (
                  <li key={skill}>
                    <span
                      onMouseEnter={() => sound.hover()}
                      className="skill-tile group flex h-full min-h-21 cursor-default flex-col items-center justify-center gap-2 border border-ink/10 bg-bone px-2 py-3 text-center transition-colors duration-300 hover:border-blood/45"
                    >
                      {/* Fixed-height slot even without a mark (SQL, Zustand, REST APIs), so labels stay on one line. */}
                      <span className="flex h-6 items-center justify-center">
                        <BrandMark
                          skill={skill}
                          size={24}
                          brandColor
                          className="grayscale opacity-65 transition duration-400 ease-web group-hover:opacity-100 group-hover:grayscale-0"
                        />
                      </span>
                      <span className="font-mono text-[0.6rem] leading-tight tracking-[0.06em] text-ink/70 transition-colors duration-300 group-hover:text-ink">
                        {skill}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
